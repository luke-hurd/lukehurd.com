/**
 * Luke Hurd Live Dashboard
 * Displays ALL live data from iOS app
 */

const Dashboard = {
    LIVE_DATA_URL: '/api/livedata.php',
    POV_URL: '/api/pov.php',
    AVERAGES_URL: '/api/averages.php',
    COMMANDS_URL: '/api/commands.php',
    POLL_INTERVAL: 10000,
    /** Bump when cache shape / merge rules change so stale vitals aren’t rehydrated. */
    CACHE_VERSION: '2',

    data: null,
    povData: null,
    averages: null,
    
    // Cache last known good values to prevent zeros from showing
    cachedData: null,

    init() {
        console.log('📊 Dashboard starting...');
        // Load cached data from localStorage
        this.loadCachedData();
        this.fetchAllData();
        setInterval(() => this.fetchAllData(), this.POLL_INTERVAL);
        this.setupInteractButtons();
    },

    loadCachedData() {
        try {
            const ver = localStorage.getItem('dashboardCacheVersion');
            if (ver !== this.CACHE_VERSION) {
                localStorage.removeItem('dashboardCache');
                localStorage.setItem('dashboardCacheVersion', this.CACHE_VERSION);
                return;
            }
            const cached = localStorage.getItem('dashboardCache');
            if (cached) {
                this.cachedData = JSON.parse(cached);
                // Show cached data immediately while fetching fresh
                if (this.cachedData) {
                    this.data = this.cachedData;
                    this.updateUI();
                }
            }
        } catch (e) {
            console.log('No cached data');
        }
    },

    saveCachedData() {
        try {
            if (this.data) {
                localStorage.setItem('dashboardCacheVersion', this.CACHE_VERSION);
                localStorage.setItem('dashboardCache', JSON.stringify(this.data));
            }
        } catch (e) {
            console.log('Failed to cache data');
        }
    },

    async fetchAllData() {
        await Promise.all([
            this.fetchLiveData(),
            this.fetchPOV(),
            this.fetchAverages()
        ]);
    },

    async fetchLiveData() {
        try {
            const res = await fetch(this.LIVE_DATA_URL);
            const newData = await res.json();
            if (newData && !newData.error) {
                // Merge new data with cached, preserving good values
                this.data = this.mergeWithCached(newData);
                this.cachedData = this.data;
                this.saveCachedData();
                this.updateUI();
            }
        } catch (e) {
            console.error('Fetch error:', e);
            document.body.classList.add('offline');
            // Still show cached data if available
            if (this.cachedData) {
                this.data = this.cachedData;
                this.updateUI();
            }
        }
    },

    /**
     * Merge new data with cached data, keeping cached values when new is 0/null
     * for noisy fields. IMPORTANT: `health` and `watch` are NOT merged — if the API
     * omits a key (undefined), merging with cache would show stale vitals (e.g. HR)
     * for weeks. Fresh payload wins for live body metrics.
     */
    mergeWithCached(newData) {
        if (!this.cachedData) return newData;

        const merged = JSON.parse(JSON.stringify(newData));

        // Never merge these: always trust the latest API snapshot for vitals.
        const noMergeSections = new Set(['health', 'watch', 'broadcast']);

        const sections = [
            'health', 'device', 'motion', 'watch', 'accessories', 'context', 'nowPlaying', 'weather',
            'nutrition', 'healthInsights', 'sleep', 'pulse', 'home', 'ambientMusic', 'musicLibrary', 'spotify',
            'network', 'speech', 'nearbyInteraction', 'broadcast'
        ];
        sections.forEach(section => {
            if (noMergeSections.has(section)) return;

            if (merged[section] && this.cachedData[section]) {
                merged[section] = this.mergeSection(this.cachedData[section], merged[section]);
            } else if (!merged[section] && this.cachedData[section]) {
                merged[section] = this.cachedData[section];
            }
        });

        return merged;
    },

    /**
     * Merge a section, keeping cached values when new values are missing
     */
    mergeSection(cached, newSection) {
        const result = { ...cached, ...newSection };
        
        // Fields where 0 is valid (counts that can legitimately be 0)
        const zeroIsValid = ['steps', 'flightsClimbed', 'standHours', 'exerciseMinutes'];
        
        for (const key in cached) {
            const newVal = newSection[key];
            const cachedVal = cached[key];
            
            // Keep cached if new is null/undefined
            if (newVal === null || newVal === undefined) {
                result[key] = cachedVal;
            }
            // Keep cached if new is 0 and 0 isn't valid for this field
            else if (newVal === 0 && !zeroIsValid.includes(key) && cachedVal && cachedVal !== 0) {
                result[key] = cachedVal;
            }
            // Keep cached if new is empty string
            else if (newVal === '' && cachedVal) {
                result[key] = cachedVal;
            }
        }
        
        return result;
    },

    async fetchPOV() {
        try {
            const res = await fetch(this.POV_URL);
            const data = await res.json();
            if (data && data.hasPhoto) {
                this.povData = data;
                this.updatePOV();
            }
        } catch (e) {
            console.log('POV not available');
        }
    },

    async fetchAverages() {
        try {
            const res = await fetch(this.AVERAGES_URL);
            const data = await res.json();
            if (data && !data.error) {
                this.averages = data;
                this.updateAverages();
            }
        } catch (e) {
            console.log('Averages not available');
        }
    },

    updateUI() {
        if (!this.data) return;
        document.body.classList.remove('offline');
        
        // Last update
        this.setText('last-update', this.timeAgo(this.data.age || 0));
        
        // Update all sections
        this.updateBroadcastBar();
        this.updateDevices();
        this.updateHeartRate();
        this.updateActivity();
        this.updateNutrition();
        this.updateSleep();
        this.updateWeather();
        this.updateEnvironment();
        this.updateMobility();
        this.updateMotion();
        this.updateContext();
        this.updateDevice();
        this.updateWatch();
        this.updateAccessories();
        this.updateMedia();
        this.updateAmbient();
        this.updateMusicLibrary();
        this.updateSpotify();
        this.updateHomeKit();
        this.updatePulse();
        this.updateLanSpeechNearby();
        this.updateHealthInsightsPayload();
        this.updateRawJson();
        this.updatePOV();
    },

    /**
     * Watch block can linger for months (last sync). Don’t let it override phone HealthKit.
     */
    isWatchPayloadStale(d, maxAgeHours = 36) {
        const last = d?.watch?.lastUpdate;
        if (!last) return true;
        const t = new Date(last).getTime();
        if (Number.isNaN(t)) return true;
        return Date.now() - t > maxAgeHours * 60 * 60 * 1000;
    },

    /**
     * When the app marks HR as HealthKit, or the watch isn’t reachable / payload is old,
     * prefer `health` over `watch` for shared vitals & activity totals.
     */
    preferHealthKitForBodyMetrics(d) {
        const src = d?.broadcast?.heartRateSource;
        if (src === 'healthkit') return true;
        if (src === 'watch') {
            if (d?.accessories?.watchReachable === true && !this.isWatchPayloadStale(d)) return false;
            return true;
        }
        if (d?.accessories?.watchReachable === true && !this.isWatchPayloadStale(d)) return false;
        return true;
    },

    /** Pick one field from health vs watch based on freshness / broadcast source. */
    pickHealthOrWatch(d, key) {
        const h = d?.health || {};
        const w = d?.watch || {};
        const hk = h[key];
        const wk = w[key];
        if (this.preferHealthKitForBodyMetrics(d)) {
            if (hk != null) return hk;
            return wk;
        }
        if (wk != null) return wk;
        return hk;
    },

    updateDevices() {
        const d = this.data;
        
        // iPhone always active if we have data
        this.setActive('chip-iphone', true);
        this.setText('iphone-battery', `${d.device?.battery || 0}%`);
        
        // Watch chip: paired, reachable, or non-stale watch payload
        const watchPaired = d.accessories?.watchConnected;
        const watchLive = d.accessories?.watchReachable === true;
        const watchFresh = d.watch?.heartRate != null && !this.isWatchPayloadStale(d);
        this.setActive('chip-watch', watchPaired || watchLive || watchFresh);
        
        const watchBattery = d.watch?.watchBattery || d.accessories?.watchBattery;
        this.setText('watch-battery', watchBattery ? `${watchBattery}%` : (watchPaired ? 'Paired' : '—%'));
        
        // AirPods
        this.setActive('chip-airpods', d.accessories?.airpodsConnected);
        
        // Glasses
        const glassesActive = d.accessories?.glassesStreaming || d.accessories?.glassesConnected || this.povData?.fresh;
        this.setActive('chip-glasses', glassesActive);
    },

    updateBroadcastBar() {
        const b = this.data?.broadcast || {};
        const pill = document.getElementById('broadcast-active');
        if (pill) {
            pill.textContent = b.isActive ? '● Broadcasting' : '○ Idle';
            pill.classList.toggle('on', !!b.isActive);
            pill.classList.toggle('off', !b.isActive);
        }
        this.setText('broadcast-sync', `Sync #${b.syncCount ?? '—'}`);
        const watchLine = b.watchAvailable
            ? (b.watchTrackingActive ? '⌚ Watch session on' : '⌚ Watch linked')
            : '⌚ Watch —';
        this.setText('broadcast-watch', watchLine);
    },

    updateHeartRate() {
        const d = this.data;
        const hr = this.pickHealthOrWatch(d, 'heartRate');
        
        this.setText('heart-rate', hr != null ? hr : '—');
        
        // Sync heartbeat animation to actual HR
        if (hr > 0) {
            const icon = document.getElementById('heart-icon');
            if (icon) {
                icon.style.animationDuration = `${60 / hr}s`;
            }
        }
        
        // Heart rate source and latency
        const broadcast = d.broadcast || {};
        const hrSourceEl = document.getElementById('hr-source');
        const hrLatencyEl = document.getElementById('hr-latency');
        
        if (hrSourceEl) {
            const source = broadcast.heartRateSource || 'none';
            const icon = source === 'watch' ? '⌚' : source === 'healthkit' ? '📱' : '—';
            const label = source === 'watch' ? 'Watch' : source === 'healthkit' ? 'HealthKit' : 'Offline';
            hrSourceEl.innerHTML = `<span class="source-icon">${icon}</span> ${label}`;
            hrSourceEl.className = `hr-source source-${source}`;
        }
        
        if (hrLatencyEl) {
            const latency = broadcast.heartRateLatency || '—';
            hrLatencyEl.textContent = latency;
            hrLatencyEl.className = `hr-latency ${broadcast.heartRateSource === 'watch' ? 'realtime' : 'delayed'}`;
        }
        
        // Other vitals (same health vs watch preference as HR)
        const rhr = this.pickHealthOrWatch(d, 'restingHeartRate');
        this.setText('resting-hr', rhr != null ? rhr : '—');
        const hrv = this.pickHealthOrWatch(d, 'hrv');
        this.setText('hrv', `${hrv != null ? hrv : '—'} ms`);
        const vo2 = this.pickHealthOrWatch(d, 'vo2Max');
        this.setText('vo2max', vo2 != null ? Number(vo2).toFixed(1) : '—');
        const resp = this.pickHealthOrWatch(d, 'respiratoryRate');
        this.setText('respiratory-rate', resp != null ? `${Number(resp).toFixed(1)} bpm` : '— bpm');
        const spo2 = d.health?.spo2;
        this.setText('health-spo2', spo2 != null ? `${spo2}%` : '—');
    },

    updateActivity() {
        const d = this.data;
        const w = d.watch || {};
        const preferH = this.preferHealthKitForBodyMetrics(d);

        const steps = Number(this.pickHealthOrWatch(d, 'steps')) || 0;
        const calories = Number(this.pickHealthOrWatch(d, 'activeCalories')) || 0;
        const exercise = Number(this.pickHealthOrWatch(d, 'exerciseMinutes')) || 0;
        const stand = Number(this.pickHealthOrWatch(d, 'standHours')) || 0;
        const distance = Number(this.pickHealthOrWatch(d, 'distance')) || 0;
        const flights = Number(this.pickHealthOrWatch(d, 'flightsClimbed')) || 0;

        this.setText('steps', steps.toLocaleString());
        this.setText('calories', calories.toLocaleString());
        this.setText('exercise', exercise);
        this.setText('stand-hours', stand);
        this.setText('distance', distance.toFixed(2));
        this.setText('flights', flights);

        // Ring goals: use watch goals when watch is live; else sensible defaults
        const goalsFromWatch = w.moveCaloriesGoal || w.exerciseGoal || w.standGoal;
        const useWatchGoals = !preferH && goalsFromWatch != null;
        const calGoal = useWatchGoals && w.moveCaloriesGoal ? w.moveCaloriesGoal : 500;
        const exGoal = useWatchGoals && w.exerciseGoal ? w.exerciseGoal : 30;
        const standGoal = useWatchGoals && w.standGoal ? w.standGoal : 12;

        this.setProgress('steps-progress', steps, 10000);
        this.setProgress('calories-progress', calories, calGoal);
        this.setProgress('exercise-progress', exercise, exGoal);
        this.setProgress('stand-progress', stand, standGoal);
    },

    updateNutrition() {
        const n = this.data?.nutrition;
        const sec = document.getElementById('section-nutrition');
        if (sec) sec.style.display = n ? '' : 'none';
        if (!n) return;

        this.setText('nutrition-calories', Math.round(n.totalCalories ?? 0).toLocaleString());
        this.setText('nutrition-protein', `P ${Math.round(n.totalProtein ?? 0)}g`);
        this.setText('nutrition-carbs', `C ${Math.round(n.totalCarbs ?? 0)}g`);
        this.setText('nutrition-fat', `F ${Math.round(n.totalFat ?? 0)}g`);
        const extra = [];
        if (n.totalSugar) extra.push(`sugar ${Math.round(n.totalSugar)}g`);
        if (n.totalFiber) extra.push(`fiber ${Math.round(n.totalFiber)}g`);
        this.setText('nutrition-meal-count', `${n.mealCount ?? 0} meals logged${extra.length ? ' · ' + extra.join(', ') : ''}`);

        const list = document.getElementById('nutrition-meals');
        if (!list) return;
        const meals = Array.isArray(n.meals) ? n.meals : [];
        if (meals.length === 0) {
            list.innerHTML = '<p class="nutrition-sub">No meals in today\'s log.</p>';
            return;
        }
        list.innerHTML = meals.map(m => {
            const name = this.escapeHtml(m.name || '—');
            const cal = Math.round(m.calories ?? 0);
            const p = Math.round(m.proteinG ?? 0);
            const c = Math.round(m.carbohydratesTotalG ?? 0);
            const f = Math.round(m.fatTotalG ?? 0);
            return `<div class="meal-row"><span class="meal-name">${name}</span><span class="meal-macros">${cal} kcal · ${p}P ${c}C ${f}F</span></div>`;
        }).join('');
    },

    updateSleep() {
        const s = this.data?.sleep;
        const sec = document.getElementById('section-sleep');
        if (sec) sec.style.display = s ? '' : 'none';
        if (!s) return;

        this.setText('sleep-score', s.sleepScore != null ? String(s.sleepScore) : '—');
        this.setText('sleep-total', s.totalSleepHours != null ? `${Number(s.totalSleepHours).toFixed(1)} h` : '—');
        this.setText('sleep-deep', s.deepSleepMinutes != null ? `${s.deepSleepMinutes} min` : '—');
        this.setText('sleep-rem', s.remSleepMinutes != null ? `${s.remSleepMinutes} min` : '—');
        this.setText('sleep-light', s.lightSleepMinutes != null ? `${s.lightSleepMinutes} min` : '—');
        this.setText('sleep-efficiency', s.sleepEfficiency != null ? `${Math.round(s.sleepEfficiency)}%` : '—');
        this.setText('sleep-focus', s.isInSleepMode ? 'On' : 'Off');
        const g = s.sleepGoalHours != null ? `${Number(s.sleepGoalHours).toFixed(1)}h goal` : '—';
        const w = s.weeklyAverageHours != null ? `${Number(s.weeklyAverageHours).toFixed(1)}h/wk` : '—';
        this.setText('sleep-goals', `${g} · ${w}`);
    },

    updateWeather() {
        const w = this.data?.weather;
        if (!w) return;
        
        this.setText('weather-temp', w.temperature ? `${w.temperature}°F` : '—°F');
        this.setText('weather-feels', w.feelsLike ? `${w.feelsLike}°F` : '—°F');
        this.setText('weather-condition', w.condition || '—');
        this.setText('weather-humidity', w.humidity ? `${w.humidity}%` : '—%');
        this.setText('weather-uv', w.uvIndex ?? '—');
        this.setText('weather-wind', w.windSpeed ? `${w.windSpeed} mph` : '— mph');
        this.setText('weather-wind-dir', w.windDirection || '—');
        this.setText('weather-aqi', w.aqi ?? '—');
    },

    updateEnvironment() {
        const d = this.data;
        const m = d.motion || {};
        const c = d.context || {};
        const h = d.health || {};
        
        this.setText('noise', d.watch?.noiseLevel ? `${d.watch.noiseLevel} dB` : '— dB');
        
        const warning = document.getElementById('noise-warning');
        if (warning) {
            warning.textContent = d.watch?.isNoiseExposureRisk ? '⚠️ Loud' : '';
        }
        
        this.setText('activity-type', m.activity || '—');
        this.setText('context-speed', c.speed ? `${c.speed.toFixed(1)} mph` : '— mph');
        this.setText('context-altitude', c.altitude ? `${Math.round(c.altitude)} ft` : '— ft');
        this.setText('context-floor', c.floor ?? '—');
        this.setText('headphone-audio', h.headphoneAudioLevel ? `${h.headphoneAudioLevel} dB` : '— dB');
        this.setText('is-moving', m.isMoving ? 'Yes' : 'No');
        this.setText('heading', m.heading ? `${Math.round(m.heading)}°` : '—°');
        
        // Nearest major city (privacy-friendly location)
        if (c.nearestCity) {
            const distance = c.nearestCityDistance ? ` (~${c.nearestCityDistance} mi)` : '';
            this.setText('nearest-city', c.nearestCity + distance);
        } else {
            this.setText('nearest-city', '—');
        }
    },

    updateMobility() {
        const h = this.data?.health || {};
        
        this.setText('walking-speed', h.walkingSpeed ? `${h.walkingSpeed.toFixed(1)} mph` : '— mph');
        this.setText('running-speed', h.runningSpeed ? `${h.runningSpeed.toFixed(1)} mph` : '— mph');
        this.setText('step-length', h.walkingStepLength ? `${h.walkingStepLength.toFixed(1)} in` : '— in');
        this.setText('walking-asymmetry', h.walkingAsymmetry ? `${h.walkingAsymmetry.toFixed(1)}%` : '—%');
        this.setText('double-support', h.walkingDoubleSupportPercentage ? `${h.walkingDoubleSupportPercentage.toFixed(1)}%` : '—%');
        this.setText('stair-up', h.stairAscentSpeed ? `${h.stairAscentSpeed.toFixed(1)} fl/min` : '— fl/min');
        this.setText('stair-down', h.stairDescentSpeed ? `${h.stairDescentSpeed.toFixed(1)} fl/min` : '— fl/min');
        this.setText('six-min-walk', h.sixMinuteWalkDistance ? `${Math.round(h.sixMinuteWalkDistance)} m` : '— m');
    },

    updateMotion() {
        const m = this.data?.motion || {};
        
        // Convert radians to degrees
        const toDeg = (rad) => rad ? `${(rad * 180 / Math.PI).toFixed(1)}°` : '—°';
        
        this.setText('motion-pitch', toDeg(m.pitch));
        this.setText('motion-roll', toDeg(m.roll));
        this.setText('motion-yaw', toDeg(m.yaw));
        
        this.setText('accel-x', m.accelerometerX ? `${m.accelerometerX.toFixed(2)} g` : '— g');
        this.setText('accel-y', m.accelerometerY ? `${m.accelerometerY.toFixed(2)} g` : '— g');
        this.setText('accel-z', m.accelerometerZ ? `${m.accelerometerZ.toFixed(2)} g` : '— g');
        
        this.setText('gyro-x', m.gyroX ? `${m.gyroX.toFixed(2)} rad/s` : '— rad/s');
        this.setText('gyro-y', m.gyroY ? `${m.gyroY.toFixed(2)} rad/s` : '— rad/s');
        this.setText('gyro-z', m.gyroZ ? `${m.gyroZ.toFixed(2)} rad/s` : '— rad/s');
    },

    updateContext() {
        const c = this.data?.context || {};
        const h = this.data?.health || {};
        
        this.setText('events-today', c.eventsToday ?? '—');
        this.setText('in-meeting', c.inMeeting ? 'Yes' : 'No');
        this.setText('meeting-ends', c.currentEventEndIn ? `${c.currentEventEndIn} min` : '— min');
        this.setText('next-event-in', c.nextEventIn ? `${c.nextEventIn} min` : '— min');
        this.setText('next-event-duration', c.nextEventDuration ? `${c.nextEventDuration} min` : '— min');
        this.setText('pending-reminders', c.pendingReminders ?? '—');
        this.setText('overdue-reminders', c.overdueReminders ?? '—');
        this.setText('sleep-hours', h.sleepHours ? `${h.sleepHours.toFixed(1)} hrs` : '— hrs');

        const names = c.calendarNames;
        if (Array.isArray(names) && names.length) {
            this.setText('calendar-names', names.slice(0, 8).join(', ') + (names.length > 8 ? '…' : ''));
        } else {
            this.setText('calendar-names', '—');
        }
        const nr = c.nextReminderTitle;
        const due = c.nextReminderDueIn;
        if (nr) {
            this.setText('next-reminder', due != null ? `${nr} (in ${due} min)` : nr);
        } else {
            this.setText('next-reminder', '—');
        }
    },

    updateDevice() {
        const d = this.data?.device || {};
        
        this.setText('device-model', d.deviceModel || '—');
        this.setText('ios-version', d.systemVersion || '—');
        this.setText('device-battery', d.battery ? `${d.battery}%` : '—%');
        this.setText('device-charging', d.isCharging ? 'Yes' : 'No');
        this.setText('thermal-state', d.thermalState || '—');
        this.setText('low-power', d.isLowPowerMode ? 'Yes' : 'No');
        this.setText('network-type', d.networkType || '—');
        this.setText('carrier', d.cellCarrier || '—');
        this.setText('brightness', d.brightness ? `${Math.round(d.brightness * 100)}%` : '—%');
        this.setText('volume', d.volume ? `${Math.round(d.volume * 100)}%` : '—%');
        this.setText('dark-mode', d.isDarkMode ? 'Yes' : 'No');
        this.setText('vpn-connected', d.isVPNConnected ? 'Yes' : 'No');
        this.setText('carplay', d.isCarPlayConnected ? 'Yes' : 'No');
        this.setText('timezone', d.timezone ? d.timezone.split('/').pop() : '—');
        
        if (d.storageUsed && d.storageTotal) {
            this.setText('storage', `${d.storageUsed.toFixed(0)}/${d.storageTotal.toFixed(0)} GB`);
        } else {
            this.setText('storage', '— GB');
        }
        
        this.setText('uptime', d.uptime ? this.formatUptime(d.uptime) : '—');
        this.setText('on-call', d.isOnPhoneCall ? 'Yes' : 'No');
        this.setText('hotspot', d.isHotspotActive ? 'On' : (d.isHotspotActive === false ? 'Off' : '—'));
        this.setText('radio-tech', d.radioTechnology || '—');
    },

    updateWatch() {
        const w = this.data?.watch || {};
        
        this.setText('watch-model', w.watchModel || '—');
        this.setText('watch-os', w.watchOS || '—');
        this.setText('watch-batt', w.watchBattery ? `${w.watchBattery}%` : '—%');
        this.setText('watch-charging', w.isWatchCharging ? 'Yes' : 'No');
        this.setText('workout-active', w.isWorkoutActive ? 'Yes' : 'No');
        this.setText('workout-type', w.workoutType || '—');
        this.setText('workout-duration', w.workoutDuration ? this.formatDuration(w.workoutDuration) : '—');
        this.setText('workout-hr-avg', w.workoutHeartRateAvg ? `${w.workoutHeartRateAvg} BPM` : '—');
        this.setText('workout-hr-max', w.workoutHeartRateMax ? `${w.workoutHeartRateMax} BPM` : '—');
        this.setText('last-ecg', w.lastECGResult || '—');
        this.setText('vo2-context', w.vo2MaxContext || '—');
        this.setText('resting-cal', w.restingCalories ? `${w.restingCalories} kcal` : '—');
        const sg = w.standGoal != null ? w.standGoal : '—';
        const eg = w.exerciseGoal != null ? w.exerciseGoal : '—';
        const mg = w.moveCaloriesGoal != null ? w.moveCaloriesGoal : '—';
        this.setText('watch-goals', `${sg} / ${eg} / ${mg}`);
        this.setText('workout-distance', w.workoutDistance != null ? `${Number(w.workoutDistance).toFixed(2)} mi` : '—');
        this.setText('last-ecg-date', w.lastECGDate || '—');
        this.setText('afib-burden', w.aFibBurden != null ? `${Number(w.aFibBurden).toFixed(1)}%` : '—');
        let fall = '—';
        if (w.fallDetectionEnabled != null) fall = w.fallDetectionEnabled ? 'On' : 'Off';
        if (w.recentFallDetected) fall = '⚠️ Fall detected';
        this.setText('fall-detection', fall);
        this.setText('watch-last-update', w.lastUpdate ? this.shortIso(w.lastUpdate) : '—');
    },

    updateAccessories() {
        const a = this.data?.accessories || {};
        
        this.setText('airpods-status', a.airpodsConnected ? 'Connected' : 'Disconnected');
        this.setText('glasses-conn', a.glassesConnected ? 'Connected' : 'Disconnected');
        this.setText('glasses-stream', a.glassesStreaming ? 'Active' : 'Off');
        this.setText('nearby-bt', a.nearbyDeviceCount ?? '—');
        
        // Nearby devices list
        const list = document.getElementById('nearby-devices-list');
        if (list && a.nearbyDevices && a.nearbyDevices.length > 0) {
            list.innerHTML = a.nearbyDevices
                .slice(0, 10)
                .map(d => `<span class="nearby-device-tag">${d}</span>`)
                .join('');
        } else if (list) {
            list.innerHTML = '';
        }
    },

    updateAmbient() {
        const a = this.data?.ambientMusic;
        const sec = document.getElementById('section-ambient');
        if (sec) sec.style.display = a && (a.ambientSong || a.ambientArtist) ? '' : 'none';
        if (!a) return;
        this.setText('ambient-song', a.ambientSong || '—');
        this.setText('ambient-artist', a.ambientArtist || '');
        this.setText('ambient-genre', a.ambientGenre ? `${a.ambientGenre}${a.ambientMatchTime ? ' · ' + this.shortIso(a.ambientMatchTime) : ''}` : '');
    },

    updateMusicLibrary() {
        const m = this.data?.musicLibrary;
        const sec = document.getElementById('section-music-lib');
        const has = m && (m.librarySongCount != null || m.libraryAlbumCount != null);
        if (sec) sec.style.display = has ? '' : 'none';
        if (!m) return;
        this.setText('lib-songs', m.librarySongCount ?? '—');
        this.setText('lib-albums', m.libraryAlbumCount ?? '—');
        this.setText('lib-artists', m.libraryArtistCount ?? '—');
        this.setText('lib-playlists', m.libraryPlaylistCount ?? '—');
        const last = [m.lastAddedSong, m.lastAddedArtist].filter(Boolean).join(' — ');
        this.setText('lib-last', last || '—');
    },

    updateSpotify() {
        const s = this.data?.spotify;
        const sec = document.getElementById('section-spotify');
        const has = s && s.spotifyConnected;
        if (sec) sec.style.display = has ? '' : 'none';
        if (!s || !s.spotifyConnected) return;
        this.setText('spotify-track', s.currentTrack || '—');
        this.setText('spotify-artist', [s.currentArtist, s.currentAlbum].filter(Boolean).join(' · '));
        this.setText('spotify-device', s.currentDeviceName ? `On ${s.currentDeviceName}` : '');
        this.setText('spotify-user', s.spotifyDisplayName || '—');
        this.setText('spotify-plan', s.spotifyProduct || '—');
        this.setText('spotify-playlists', s.playlistCount ?? '—');
        this.setText('spotify-saved', s.savedTrackCount ?? '—');
    },

    updateHomeKit() {
        const h = this.data?.home;
        const sec = document.getElementById('section-homekit');
        const has = h && h.homeCount != null;
        if (sec) sec.style.display = has ? '' : 'none';
        if (!h) return;
        this.setText('hk-homes', h.homeCount ?? '—');
        this.setText('hk-primary', h.primaryHomeName || '—');
        this.setText('hk-accessories', h.totalAccessoryCount ?? '—');
        this.setText('hk-reachable', h.reachableAccessoryCount ?? '—');
        this.setText('hk-rooms', h.totalRoomCount ?? '—');
        this.setText('hk-scenes', h.sceneCount ?? '—');
        const types = h.accessoryTypes;
        this.setText('hk-types', Array.isArray(types) && types.length ? types.slice(0, 12).join(', ') : '—');
    },

    updatePulse() {
        const p = this.data?.pulse;
        const sec = document.getElementById('section-pulse');
        if (sec) sec.style.display = p ? '' : 'none';
        if (!p) return;
        this.setText('pulse-focus', p.isFocusActive ? 'On' : 'Off');
        this.setText('pulse-bio', p.biometricType || '—');
        this.setText('pulse-ssid', p.wifiSSID || '—');
        this.setText('pulse-prox', p.proximityDetected ? 'Near' : 'No');
        this.setText('pulse-photos', p.photoLibraryCount ?? '—');
        this.setText('pulse-contacts', p.contactCount ?? '—');
    },

    updateLanSpeechNearby() {
        const n = this.data?.network;
        const sp = this.data?.speech;
        const ni = this.data?.nearbyInteraction;
        const has = (n && (n.discoveredDeviceCount != null || n.localHostname)) || sp || ni;
        const sec = document.getElementById('section-lan');
        if (sec) sec.style.display = has ? '' : 'none';

        this.setText('lan-count', n?.discoveredDeviceCount ?? '—');
        this.setText('lan-host', n?.localHostname || '—');
        const svcs = n?.discoveredServices;
        this.setText('lan-services', Array.isArray(svcs) && svcs.length ? svcs.slice(0, 15).join(', ') : '—');

        let speech = '—';
        if (sp) {
            speech = sp.isListening ? '🎤 listening' : '';
            if (sp.lastTranscription) speech += (speech ? ' · ' : '') + sp.lastTranscription;
            if (sp.locale) speech += (speech !== '—' ? ' · ' : '') + sp.locale;
        }
        this.setText('speech-snippet', speech === '' ? '—' : speech);

        if (ni) {
            this.setText('ni-supported', ni.isSupported ? 'Supported' : 'No');
        } else {
            this.setText('ni-supported', '—');
        }
    },

    updateHealthInsightsPayload() {
        const hi = this.data?.healthInsights;
        const sec = document.getElementById('section-insights');
        const grid = document.getElementById('insights-summary');
        const seriesEl = document.getElementById('insights-series');
        if (!sec || !grid) return;

        if (!hi || typeof hi !== 'object') {
            sec.style.display = 'none';
            return;
        }
        const hasAny = Object.keys(hi).some(k => hi[k] != null && (!Array.isArray(hi[k]) || hi[k].length));
        if (!hasAny) {
            sec.style.display = 'none';
            return;
        }
        sec.style.display = '';

        const chips = [
            ['Avg HR today', hi.avgHeartRateToday, ' BPM'],
            ['Avg HR 7d', hi.avgHeartRate7Day, ' BPM'],
            ['Avg HR 30d', hi.avgHeartRate30Day, ' BPM'],
            ['Resting HR 7d', hi.restingHeartRate7DayAvg, ' BPM'],
            ['Avg steps 7d', hi.avgDailySteps7Day, ''],
            ['Avg steps 30d', hi.avgDailySteps30Day, ''],
            ['Avg sleep 7d', hi.avgSleepDuration7Day, ' h'],
            ['Avg HRV 7d', hi.avgHRV7Day, ' ms'],
            ['Avg SpO₂ 7d', hi.avgSpO27Day, '%'],
            ['Avg walk speed 7d', hi.avgWalkingSpeed7Day, ' mph'],
            ['Calories week', hi.totalCaloriesWeek, ''],
            ['Exercise week', hi.totalExerciseWeek, ' min'],
            ['Distance week', hi.totalDistanceWeek, ' mi'],
            ['Flights week', hi.totalFlightsWeek, ''],
        ];

        grid.innerHTML = chips
            .filter(([, v]) => v != null)
            .map(([label, v, suf]) => `
                <div class="insight-chip">
                    <div class="insight-chip-label">${this.escapeHtml(label)}</div>
                    <div class="insight-chip-value">${this.escapeHtml(String(v))}${this.escapeHtml(suf)}</div>
                </div>
            `).join('');

        if (!seriesEl) return;
        const seriesKeys = [
            ['dailySteps', 'Steps'],
            ['dailyAvgHeartRate', 'Avg HR'],
            ['dailySleep', 'Sleep (h)'],
            ['dailyCalories', 'Calories'],
            ['dailyExercise', 'Exercise min'],
            ['dailyDistance', 'Distance'],
            ['dailyFlights', 'Flights'],
            ['dailyAvgHRV', 'HRV'],
        ];
        const blocks = [];
        for (const [key, title] of seriesKeys) {
            const arr = hi[key];
            if (!Array.isArray(arr) || !arr.length) continue;
            const lines = arr.slice(-14).map(row => {
                const d = row.date || row.id || '';
                const val = row.value != null ? (typeof row.value === 'number' ? row.value.toFixed(1) : row.value) : '';
                return `${d}: ${val}`;
            }).join('\n');
            blocks.push(`<div class="insight-series-block"><div class="insight-series-title">${this.escapeHtml(title)}</div><pre class="insight-series-rows">${this.escapeHtml(lines)}</pre></div>`);
        }
        seriesEl.innerHTML = blocks.length ? blocks.join('') : '<p class="nutrition-sub">No daily series in payload.</p>';
    },

    updateMedia() {
        const np = this.data?.nowPlaying;
        const card = document.getElementById('media-card');
        
        // iOS sends "song", not "title"
        const songTitle = np?.song || np?.title;
        
        if (np?.isPlaying) {
            card?.classList.add('playing');
            this.setText('media-song', songTitle || 'Unknown');
            this.setText('media-artist', np.artist || '');
            this.setText('media-album', np.album || '');
            this.setText('media-status', '▶ PLAYING');
            
            // Progress bar
            if (np.duration && np.elapsed) {
                const pct = (np.elapsed / np.duration) * 100;
                this.setProgress('media-progress', np.elapsed, np.duration);
                this.setText('media-time', `${this.formatDuration(np.elapsed)} / ${this.formatDuration(np.duration)}`);
            }
        } else if (songTitle) {
            card?.classList.remove('playing');
            this.setText('media-song', songTitle);
            this.setText('media-artist', np.artist || '');
            this.setText('media-album', np.album || '');
            this.setText('media-status', '⏸ PAUSED');
        } else {
            card?.classList.remove('playing');
            this.setText('media-song', 'Nothing playing');
            this.setText('media-artist', '');
            this.setText('media-album', '');
            this.setText('media-status', '');
            this.setText('media-time', '');
        }
    },

    updatePOV() {
        if (!this.povData) return;
        
        const img = document.getElementById('pov-image');
        const placeholder = document.getElementById('pov-placeholder');
        
        if (this.povData.url) {
            if (img) {
                img.src = this.povData.url + '?t=' + Date.now();
                img.style.display = 'block';
                img.onerror = () => {
                    img.style.display = 'none';
                    if (placeholder) placeholder.style.display = 'flex';
                };
            }
            if (placeholder) placeholder.style.display = 'none';
            
            this.setText('pov-timestamp', this.timeAgo(this.povData.age || 0));
        }
    },

    updateAverages() {
        if (!this.averages) return;
        const a = this.averages;
        
        // Today
        this.setText('avg-hr-today', a.today?.avgHeartRate ? `${Math.round(a.today.avgHeartRate)} BPM` : '—');
        this.setText('avg-steps-today', a.today?.totalSteps ? a.today.totalSteps.toLocaleString() : '—');
        
        // Week
        this.setText('avg-hr-week', a.week?.avgHeartRate ? `${Math.round(a.week.avgHeartRate)} BPM` : '—');
        this.setText('avg-steps-week', a.week?.avgSteps ? Math.round(a.week.avgSteps).toLocaleString() : '—');
        
        // All time
        this.setText('avg-hr-alltime', a.allTime?.avgHeartRate ? `${Math.round(a.allTime.avgHeartRate)} BPM` : '—');
        this.setText('days-tracked', a.allTime?.daysTracked || '—');
    },

    updateRawJson() {
        const el = document.getElementById('raw-json');
        if (el && this.data) {
            el.textContent = JSON.stringify(this.data, null, 2);
        }
    },

    // Helpers
    setText(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    },

    setActive(id, active) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('active', !!active);
    },

    setProgress(id, value, max) {
        const el = document.getElementById(id);
        if (el) {
            const pct = Math.min((value / max) * 100, 100);
            el.style.width = `${pct}%`;
        }
    },

    timeAgo(seconds) {
        if (seconds < 10) return 'just now';
        if (seconds < 60) return `${Math.floor(seconds)}s ago`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    },

    formatUptime(seconds) {
        const days = Math.floor(seconds / 86400);
        const hours = Math.floor((seconds % 86400) / 3600);
        if (days > 0) return `${days}d ${hours}h`;
        return `${hours}h ${Math.floor((seconds % 3600) / 60)}m`;
    },

    formatDuration(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    escapeHtml(s) {
        if (s == null) return '';
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    },

    shortIso(iso) {
        if (!iso || typeof iso !== 'string') return '';
        const d = new Date(iso);
        return Number.isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    },

    // Interact buttons
    setupInteractButtons() {
        const buttons = document.querySelectorAll('.interact-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => this.sendCommand(btn));
        });
        
        const customInput = document.getElementById('custom-message');
        const counter = document.getElementById('char-counter');
        if (customInput && counter) {
            const updateCount = () => {
                const len = customInput.value.length;
                counter.textContent = `${len} / 100`;
            };
            customInput.addEventListener('input', updateCount);
            updateCount();
        }
    },

    async sendCommand(btn) {
        const command = btn.dataset.command;
        if (!command) return;
        
        const status = document.getElementById('interact-status');
        const customInput = document.getElementById('custom-message');
        const message = command === 'custom_notify' && customInput ? customInput.value.trim() : undefined;
        
        if (command === 'custom_notify' && (!message || message.length === 0)) {
            status.textContent = '✗ Please enter a message';
            status.className = 'interact-status error';
            return;
        }
        
        // Disable button and show sending state
        btn.disabled = true;
        btn.classList.add('sending');
        status.textContent = 'Sending...';
        status.className = 'interact-status';
        
        try {
            const res = await fetch(this.COMMANDS_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command, message })
            });
            
            const data = await res.json();
            
            if (res.ok && data.success) {
                const pushInfo = data.pushStatusText ? ` (${data.pushStatusText})` : '';
                status.textContent = `✓ ${data.message || 'Sent!'} Queue position: ${data.queuePosition}${pushInfo}`;
                status.className = 'interact-status success';
                
                // Keep disabled for rate limit period (30s)
                setTimeout(() => {
                    btn.disabled = false;
                    btn.classList.remove('sending');
                }, 30000);
                
                if (command === 'custom_notify' && customInput) {
                    customInput.value = '';
                    const counter = document.getElementById('char-counter');
                    if (counter) counter.textContent = '0 / 100';
                }
            } else {
                status.textContent = `✗ ${data.message || 'Failed'}`;
                status.className = 'interact-status error';
                btn.disabled = false;
                btn.classList.remove('sending');
            }
        } catch (e) {
            status.textContent = '✗ Network error';
            status.className = 'interact-status error';
            btn.disabled = false;
            btn.classList.remove('sending');
        }
        
        // Clear status after 5s
        setTimeout(() => {
            status.textContent = '';
        }, 5000);
    }
};

document.addEventListener('DOMContentLoaded', () => Dashboard.init());
