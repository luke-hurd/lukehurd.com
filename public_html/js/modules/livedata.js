//
//  livedata.js
//  Live Data Module v2.0
//
//  Polls Luke's live biometric data and updates the Lukentosh GUI
//  Now with tabs, Watch data priority, and source badges!
//

export class LiveDataManager {
    constructor() {
        this.apiUrl = '/api/livedata.php';
        this.pollInterval = 10000;  // 10 seconds
        this.pollTimer = null;
        this.isPolling = false;
        this.syncCount = 0;
        this.lastData = null;
        this.watchDataFresh = false;  // Track if we have fresh Watch data
        this.currentTab = 'overview';
        
        // DOM elements (cached after first use)
        this.elements = {};
    }
    
    // Initialize tab switching
    initTabs() {
        const tabs = document.querySelectorAll('.livedata-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });
    }
    
    // Switch active tab
    switchTab(tabName) {
        this.currentTab = tabName;
        
        // Update tab buttons
        const tabs = document.querySelectorAll('.livedata-tab');
        tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });
        
        // Update tab content
        const contents = document.querySelectorAll('.livedata-tab-content');
        contents.forEach(content => {
            const isActive = content.id === `tab-${tabName}`;
            content.classList.toggle('active', isActive);
        });
    }
    
    // Cache DOM elements for performance
    cacheElements() {
        this.elements = {
            // Status
            statusDot: document.querySelector('#livedata-status .status-dot'),
            statusText: document.querySelector('#livedata-status .status-text'),
            lastUpdate: document.getElementById('livedata-last-update'),
            content: document.getElementById('livedata-content'),
            
            // ===== DESKTOP WIDGETS =====
            widgetHeart: document.getElementById('widget-heart'),
            widgetHrValue: document.getElementById('widget-hr-value'),
            widgetHrSource: document.getElementById('widget-hr-source'),
            widgetActivity: document.getElementById('widget-activity'),
            widgetActivityIcon: document.getElementById('widget-activity-icon'),
            widgetActivityText: document.getElementById('widget-activity-text'),
            widgetStepsValue: document.getElementById('widget-steps-value'),
            widgetBattery: document.getElementById('widget-battery'),
            widgetIphoneBattery: document.getElementById('widget-iphone-battery'),
            widgetWatchBattery: document.getElementById('widget-watch-battery'),
            widgetNowPlaying: document.getElementById('widget-nowplaying'),
            widgetNpIcon: document.getElementById('widget-np-icon'),
            widgetNpSong: document.getElementById('widget-np-song'),
            widgetNpArtist: document.getElementById('widget-np-artist'),
            
            // ===== OVERVIEW TAB =====
            // Watch Hero Section
            watchHeroSection: document.getElementById('ld-watch-hero'),
            watchHeroHr: document.getElementById('ld-watch-hero-hr'),
            watchHeroRestingHr: document.getElementById('ld-watch-hero-resting'),
            watchHeroBattery: document.getElementById('ld-watch-hero-battery'),
            watchHeroModel: document.getElementById('ld-watch-hero-model'),
            watchSession: document.getElementById('ld-watch-session'),
            watchSessionDuration: document.getElementById('ld-watch-session-duration'),
            
            // Quick Stats
            heartRate: document.getElementById('ld-heartrate'),
            steps: document.getElementById('ld-steps'),
            calories: document.getElementById('ld-calories'),
            caloriesGoal: document.getElementById('ld-calories-goal'),
            battery: document.getElementById('ld-battery'),
            batteryIcon: document.getElementById('ld-battery-icon'),
            
            // Source Badges
            vitalsBadge: document.getElementById('ld-vitals-badge'),
            activityBadge: document.getElementById('ld-activity-badge'),
            healthBadge: document.getElementById('ld-health-badge'),
            watchStatusBadge: document.getElementById('ld-watch-status-badge'),
            
            // Activity Rings Section
            ringsSection: document.getElementById('ld-rings'),
            ringMove: document.getElementById('ld-ring-move'),
            ringMoveGoal: document.getElementById('ld-ring-move-goal'),
            exercise: document.getElementById('ld-exercise'),
            exerciseGoal: document.getElementById('ld-exercise-goal'),
            stand: document.getElementById('ld-stand'),
            standGoal: document.getElementById('ld-stand-goal'),
            
            // Activity Bar
            activityIcon: document.getElementById('ld-activity-icon'),
            activityType: document.getElementById('ld-activity-type'),
            networkIcon: document.getElementById('ld-network-icon'),
            network: document.getElementById('ld-network'),
            
            // ===== HEALTH TAB =====
            healthHr: document.getElementById('ld-health-hr'),
            hrv: document.getElementById('ld-hrv'),
            restingHr: document.getElementById('ld-resting-hr'),
            restingHrRow: document.getElementById('ld-resting-hr-row'),
            respRate: document.getElementById('ld-resp-rate'),
            respRateRow: document.getElementById('ld-resp-rate-row'),
            spo2: document.getElementById('ld-spo2'),
            sleep: document.getElementById('ld-sleep'),
            
            healthSteps: document.getElementById('ld-health-steps'),
            distance: document.getElementById('ld-distance'),
            flights: document.getElementById('ld-flights'),
            healthExercise: document.getElementById('ld-health-exercise'),
            healthExerciseGoal: document.getElementById('ld-health-exercise-goal'),
            exerciseRow: document.getElementById('ld-exercise-row'),
            healthStand: document.getElementById('ld-health-stand'),
            healthStandGoal: document.getElementById('ld-health-stand-goal'),
            standRow: document.getElementById('ld-stand-row'),
            
            // Watch Sensors
            watchSensorsSection: document.getElementById('ld-watch-sensors-section'),
            vo2max: document.getElementById('ld-vo2max'),
            vo2maxContext: document.getElementById('ld-vo2max-context'),
            noiseLevel: document.getElementById('ld-noise-level'),
            noiseWarning: document.getElementById('ld-noise-warning'),
            ecgResult: document.getElementById('ld-ecg-result'),
            ecgRow: document.getElementById('ld-ecg-row'),
            restingCalories: document.getElementById('ld-resting-calories'),
            workoutStats: document.getElementById('ld-workout-stats'),
            workoutAvgHr: document.getElementById('ld-workout-avg-hr'),
            workoutMaxHr: document.getElementById('ld-workout-max-hr'),
            workoutCalories: document.getElementById('ld-workout-calories'),
            
            // ===== DEVICE TAB =====
            deviceBattery: document.getElementById('ld-device-battery'),
            deviceNetwork: document.getElementById('ld-device-network'),
            thermal: document.getElementById('ld-thermal'),
            wifi: document.getElementById('ld-wifi'),
            wifiRow: document.getElementById('ld-wifi-row'),
            carrier: document.getElementById('ld-carrier'),
            carrierRow: document.getElementById('ld-carrier-row'),
            model: document.getElementById('ld-model'),
            darkMode: document.getElementById('ld-darkmode'),
            lowPower: document.getElementById('ld-lowpower'),
            lowPowerRow: document.getElementById('ld-lowpower-row'),
            vpn: document.getElementById('ld-vpn'),
            vpnRow: document.getElementById('ld-vpn-row'),
            carplay: document.getElementById('ld-carplay'),
            carplayRow: document.getElementById('ld-carplay-row'),
            
            watch: document.getElementById('ld-watch'),
            watchBattery: document.getElementById('ld-watch-battery'),
            watchBatteryRow: document.getElementById('ld-watch-battery-row'),
            watchOS: document.getElementById('ld-watchos'),
            watchOSRow: document.getElementById('ld-watchos-row'),
            
            airpods: document.getElementById('ld-airpods'),
            nearbyDevices: document.getElementById('ld-nearby'),
            
            speed: document.getElementById('ld-speed'),
            altitude: document.getElementById('ld-altitude'),
            heading: document.getElementById('ld-heading'),
            accel: document.getElementById('ld-accel'),
            gyro: document.getElementById('ld-gyro'),
            
            // ===== CONTEXT TAB =====
            eventsToday: document.getElementById('ld-events-today'),
            nextEvent: document.getElementById('ld-next-event'),
            nextEventRow: document.getElementById('ld-next-event-row'),
            tasks: document.getElementById('ld-tasks'),
            timezone: document.getElementById('ld-timezone'),
            
            weatherIcon: document.getElementById('ld-weather-icon'),
            temp: document.getElementById('ld-temp'),
            condition: document.getElementById('ld-condition'),
            feels: document.getElementById('ld-feels'),
            humidity: document.getElementById('ld-humidity'),
            uv: document.getElementById('ld-uv'),
            wind: document.getElementById('ld-wind'),
            
            nowPlayingSection: document.getElementById('ld-nowplaying-section'),
            playStatus: document.getElementById('ld-play-status'),
            song: document.getElementById('ld-song'),
            artist: document.getElementById('ld-artist'),
            
            // Footer
            syncCount: document.getElementById('ld-sync-count')
        };
    }
    
    // Start polling
    start() {
        if (this.isPolling) return;
        
        this.cacheElements();
        this.initTabs();
        this.isPolling = true;
        
        // Initial fetch
        this.fetchData();
        
        // Start interval
        this.pollTimer = setInterval(() => this.fetchData(), this.pollInterval);
        console.log('📡 Live Data polling started');
    }
    
    // Stop polling
    stop() {
        if (this.pollTimer) {
            clearInterval(this.pollTimer);
            this.pollTimer = null;
        }
        this.isPolling = false;
        console.log('📡 Live Data polling stopped');
    }
    
    // Fetch data from API
    async fetchData() {
        try {
            const response = await fetch(this.apiUrl);
            const data = await response.json();
            
            this.lastData = data;
            this.syncCount++;
            
            // Check if Watch data is fresh (within last 30 seconds)
            this.watchDataFresh = this.isWatchDataFresh(data.watch);
            
            this.updateDisplay(data);
            
        } catch (error) {
            console.error('Live Data fetch error:', error);
            this.showOffline('Connection error');
        }
    }
    
    // Check if Watch data is recent
    isWatchDataFresh(watch) {
        if (!watch || !watch.lastUpdate) return false;
        
        try {
            const lastUpdate = new Date(watch.lastUpdate);
            const now = new Date();
            const ageSeconds = (now - lastUpdate) / 1000;
            return ageSeconds < 30;
        } catch {
            return false;
        }
    }
    
    // Update the display with new data
    updateDisplay(data) {
        if (!this.elements.statusDot) {
            this.cacheElements();
        }
        
        // Update connection status
        if (data.online) {
            this.showOnline(data.age);
            this.elements.content?.classList.remove('livedata-offline');
        } else {
            this.showOffline(data.lastSeen || 'Offline');
            this.elements.content?.classList.add('livedata-offline');
        }
        
        // Update sync count
        if (this.elements.syncCount) {
            this.elements.syncCount.textContent = this.syncCount;
        }
        
        // Update all sections
        this.updateOverviewTab(data);
        this.updateHealthTab(data);
        this.updateDeviceTab(data);
        this.updateContextTab(data);
        
        // Update desktop widgets
        this.updateDesktopWidgets(data);
    }
    
    // ===== DESKTOP WIDGETS =====
    updateDesktopWidgets(data) {
        const { health, watch, device, motion, nowPlaying } = data;
        
        // Heart Rate Widget
        if (this.elements.widgetHeart) {
            const hr = this.watchDataFresh && watch?.heartRate 
                ? watch.heartRate 
                : health?.heartRate;
            
            if (this.elements.widgetHrValue) {
                this.elements.widgetHrValue.textContent = hr ?? '--';
            }
            if (this.elements.widgetHrSource) {
                this.elements.widgetHrSource.textContent = this.watchDataFresh ? '⌚' : '📱';
            }
            
            // Toggle offline class
            this.elements.widgetHeart.classList.toggle('offline', !data.online);
        }
        
        // Activity Widget
        if (this.elements.widgetActivity) {
            const activity = motion?.activity || 'unknown';
            const activityIcons = {
                'stationary': '🧍',
                'walking': '🚶',
                'running': '🏃',
                'cycling': '🚴',
                'automotive': '🚗',
                'unknown': '❓'
            };
            
            if (this.elements.widgetActivityIcon) {
                this.elements.widgetActivityIcon.textContent = activityIcons[activity] || '❓';
            }
            if (this.elements.widgetActivityText) {
                const displayActivity = activity === 'stationary' ? 'Still' : activity;
                this.elements.widgetActivityText.textContent = displayActivity.charAt(0).toUpperCase() + displayActivity.slice(1);
            }
            
            // Steps
            const steps = this.watchDataFresh && watch?.steps !== undefined 
                ? watch.steps 
                : (health?.steps || 0);
            
            if (this.elements.widgetStepsValue) {
                // Format steps nicely (e.g., 12.3K for 12300)
                if (steps >= 10000) {
                    this.elements.widgetStepsValue.textContent = (steps / 1000).toFixed(1) + 'K';
                } else {
                    this.elements.widgetStepsValue.textContent = steps.toLocaleString();
                }
            }
            
            this.elements.widgetActivity.classList.toggle('offline', !data.online);
        }
        
        // Battery Widget
        if (this.elements.widgetBattery) {
            if (this.elements.widgetIphoneBattery) {
                const iphoneBattery = device?.battery;
                const charging = device?.isCharging ? '⚡' : '';
                this.elements.widgetIphoneBattery.textContent = iphoneBattery !== undefined 
                    ? `${charging}${iphoneBattery}%` 
                    : '--%';
            }
            
            if (this.elements.widgetWatchBattery) {
                const watchBattery = watch?.watchBattery;
                const watchCharging = watch?.isWatchCharging ? '⚡' : '';
                this.elements.widgetWatchBattery.textContent = this.watchDataFresh && watchBattery !== undefined 
                    ? `${watchCharging}${watchBattery}%` 
                    : '--%';
            }
            
            this.elements.widgetBattery.classList.toggle('offline', !data.online);
        }
        
        // Now Playing Widget
        if (this.elements.widgetNowPlaying) {
            if (nowPlaying?.song) {
                this.elements.widgetNowPlaying.style.display = 'flex';
                
                if (this.elements.widgetNpIcon) {
                    this.elements.widgetNpIcon.textContent = nowPlaying.isPlaying ? '▶️' : '⏸️';
                }
                if (this.elements.widgetNpSong) {
                    this.elements.widgetNpSong.textContent = nowPlaying.song;
                }
                if (this.elements.widgetNpArtist) {
                    this.elements.widgetNpArtist.textContent = nowPlaying.artist || '—';
                }
            } else {
                this.elements.widgetNowPlaying.style.display = 'none';
            }
        }
    }
    
    // ===== OVERVIEW TAB =====
    updateOverviewTab(data) {
        this.updateWatchHero(data.watch);
        this.updateQuickStats(data);
        this.updateActivityRings(data.watch);
        this.updateActivityBar(data);
    }
    
    // Update Watch Hero section
    updateWatchHero(watch) {
        if (!this.elements.watchHeroSection) return;
        
        if (this.watchDataFresh && watch) {
            this.elements.watchHeroSection.style.display = 'flex';
            
            // Big heart rate
            if (this.elements.watchHeroHr) {
                this.elements.watchHeroHr.textContent = watch.heartRate ?? '--';
            }
            
            // Resting heart rate
            if (this.elements.watchHeroRestingHr) {
                this.elements.watchHeroRestingHr.textContent = watch.restingHeartRate 
                    ? `Resting: ${watch.restingHeartRate} BPM` 
                    : '';
            }
            
            // Watch info
            if (this.elements.watchHeroBattery) {
                const charging = watch.isWatchCharging ? '⚡ ' : '🔋 ';
                this.elements.watchHeroBattery.textContent = watch.watchBattery 
                    ? `${charging}${watch.watchBattery}%` 
                    : '';
            }
            
            if (this.elements.watchHeroModel) {
                this.elements.watchHeroModel.textContent = watch.watchModel?.replace('Apple Watch ', '') || '';
            }
            
            // Session status
            if (this.elements.watchSession) {
                if (watch.isWorkoutActive) {
                    this.elements.watchSession.style.display = 'flex';
                    if (this.elements.watchSessionDuration) {
                        this.elements.watchSessionDuration.textContent = this.formatDurationLong(watch.workoutDuration || 0);
                    }
                } else {
                    this.elements.watchSession.style.display = 'none';
                }
            }
        } else {
            this.elements.watchHeroSection.style.display = 'none';
        }
    }
    
    // Update quick stats grid
    updateQuickStats(data) {
        const { health, watch, device } = data;
        
        // Heart Rate - prefer Watch
        const hr = this.watchDataFresh && watch?.heartRate 
            ? watch.heartRate 
            : health?.heartRate;
        
        if (this.elements.heartRate) {
            if (hr) {
                this.elements.heartRate.textContent = `${hr} BPM`;
                this.elements.heartRate.classList.add('heartbeat');
            } else {
                this.elements.heartRate.textContent = '—';
                this.elements.heartRate.classList.remove('heartbeat');
            }
        }
        
        // Update source badge
        if (this.elements.vitalsBadge) {
            this.elements.vitalsBadge.textContent = this.watchDataFresh ? '⌚' : '📱';
            this.elements.vitalsBadge.className = `ld-stat-source ${this.watchDataFresh ? 'watch' : 'phone'}`;
        }
        
        // Steps - prefer Watch
        const steps = this.watchDataFresh && watch?.steps !== undefined 
            ? watch.steps 
            : (health?.steps || 0);
        
        if (this.elements.steps) {
            this.elements.steps.textContent = steps.toLocaleString();
        }
        
        if (this.elements.activityBadge) {
            this.elements.activityBadge.textContent = this.watchDataFresh ? '⌚' : '📱';
            this.elements.activityBadge.className = `ld-stat-source ${this.watchDataFresh ? 'watch' : 'phone'}`;
        }
        
        // Calories - prefer Watch
        const calories = this.watchDataFresh && watch?.activeCalories !== undefined 
            ? watch.activeCalories 
            : health?.activeCalories;
        
        if (this.elements.calories) {
            this.elements.calories.textContent = calories ? `${calories}` : '—';
        }
        if (this.elements.caloriesGoal) {
            this.elements.caloriesGoal.textContent = this.watchDataFresh && watch?.moveCaloriesGoal 
                ? `/${watch.moveCaloriesGoal}` 
                : '';
        }
        
        // Battery
        if (device?.battery !== undefined) {
            let batteryIcon = '🔋';
            if (device.isCharging) batteryIcon = '⚡';
            else if (device.battery <= 20) batteryIcon = '🪫';
            
            if (this.elements.batteryIcon) this.elements.batteryIcon.textContent = batteryIcon;
            if (this.elements.battery) this.elements.battery.textContent = `${device.battery}%`;
        }
    }
    
    // Update activity rings
    updateActivityRings(watch) {
        if (!this.elements.ringsSection) return;
        
        if (this.watchDataFresh && watch) {
            this.elements.ringsSection.style.display = 'block';
            
            // Move (calories)
            if (this.elements.ringMove) {
                this.elements.ringMove.textContent = watch.activeCalories ?? '—';
            }
            if (this.elements.ringMoveGoal) {
                this.elements.ringMoveGoal.textContent = watch.moveCaloriesGoal 
                    ? `/ ${watch.moveCaloriesGoal} kcal` 
                    : '';
            }
            
            // Exercise
            if (this.elements.exercise) {
                this.elements.exercise.textContent = watch.exerciseMinutes ?? '—';
            }
            if (this.elements.exerciseGoal) {
                this.elements.exerciseGoal.textContent = watch.exerciseGoal 
                    ? `/ ${watch.exerciseGoal} min` 
                    : '';
            }
            
            // Stand
            if (this.elements.stand) {
                this.elements.stand.textContent = watch.standHours ?? '—';
            }
            if (this.elements.standGoal) {
                this.elements.standGoal.textContent = watch.standGoal 
                    ? `/ ${watch.standGoal} hrs` 
                    : '';
            }
        } else {
            this.elements.ringsSection.style.display = 'none';
        }
    }
    
    // Update activity bar
    updateActivityBar(data) {
        const { motion, device } = data;
        
        // Activity type
        const activity = motion?.activity || 'unknown';
        const activityIcons = {
            'stationary': '🧍',
            'walking': '🚶',
            'running': '🏃',
            'cycling': '🚴',
            'automotive': '🚗',
            'unknown': '❓'
        };
        
        if (this.elements.activityIcon) {
            this.elements.activityIcon.textContent = activityIcons[activity] || '❓';
        }
        if (this.elements.activityType) {
            this.elements.activityType.textContent = activity.toUpperCase();
        }
        
        // Network
        const networkIcons = { 'wifi': '📶', 'cellular': '📱', 'offline': '📵' };
        const networkType = device?.networkType || 'offline';
        
        if (this.elements.networkIcon) {
            this.elements.networkIcon.textContent = networkIcons[networkType] || '📶';
        }
        if (this.elements.network) {
            const netDisplay = device?.wifiName || networkType;
            this.elements.network.textContent = netDisplay.charAt(0).toUpperCase() + netDisplay.slice(1);
        }
    }
    
    // ===== HEALTH TAB =====
    updateHealthTab(data) {
        const { health, watch } = data;
        
        // Update health badge
        if (this.elements.healthBadge) {
            if (this.watchDataFresh) {
                this.elements.healthBadge.innerHTML = '⌚ Watch';
                this.elements.healthBadge.className = 'ld-card-badge watch';
            } else {
                this.elements.healthBadge.innerHTML = '📱 iPhone';
                this.elements.healthBadge.className = 'ld-card-badge phone';
            }
        }
        
        // Heart rate
        const hr = this.watchDataFresh && watch?.heartRate ? watch.heartRate : health?.heartRate;
        if (this.elements.healthHr) {
            this.elements.healthHr.textContent = hr ? `${hr} BPM` : '—';
        }
        
        // HRV
        const hrv = this.watchDataFresh && watch?.hrv ? watch.hrv : health?.hrv;
        if (this.elements.hrv) {
            this.elements.hrv.textContent = hrv ? `${hrv} ms` : '—';
        }
        
        // Resting HR
        if (this.elements.restingHr) {
            this.elements.restingHr.textContent = this.watchDataFresh && watch?.restingHeartRate 
                ? `${watch.restingHeartRate} BPM` 
                : '—';
        }
        
        // SpO2
        if (this.elements.spo2) {
            this.elements.spo2.textContent = health?.spo2 ? `${health.spo2}%` : '—';
        }
        
        // Respiratory Rate
        if (this.elements.respRate) {
            this.elements.respRate.textContent = this.watchDataFresh && watch?.respiratoryRate 
                ? `${Math.round(watch.respiratoryRate)}/min` 
                : '—';
        }
        
        // Sleep
        if (this.elements.sleep && health?.sleepHours) {
            const hours = Math.floor(health.sleepHours);
            const mins = Math.round((health.sleepHours - hours) * 60);
            this.elements.sleep.textContent = `${hours}h ${mins}m`;
        } else if (this.elements.sleep) {
            this.elements.sleep.textContent = '—';
        }
        
        // Activity data
        const steps = this.watchDataFresh && watch?.steps !== undefined ? watch.steps : (health?.steps || 0);
        if (this.elements.healthSteps) {
            this.elements.healthSteps.textContent = steps.toLocaleString();
        }
        
        const distance = this.watchDataFresh && watch?.distance !== undefined ? watch.distance : health?.distance;
        if (this.elements.distance) {
            this.elements.distance.textContent = distance !== undefined ? `${distance.toFixed(1)} mi` : '—';
        }
        
        const flights = this.watchDataFresh && watch?.flightsClimbed !== undefined ? watch.flightsClimbed : health?.flightsClimbed;
        if (this.elements.flights) {
            this.elements.flights.textContent = flights !== undefined ? `${flights}` : '—';
        }
        
        // Exercise (Watch only)
        if (this.elements.healthExercise) {
            this.elements.healthExercise.textContent = this.watchDataFresh && watch?.exerciseMinutes !== undefined 
                ? watch.exerciseMinutes 
                : '—';
        }
        if (this.elements.healthExerciseGoal) {
            this.elements.healthExerciseGoal.textContent = this.watchDataFresh && watch?.exerciseGoal 
                ? `/${watch.exerciseGoal} min` 
                : ' min';
        }
        
        // Stand (Watch only)
        if (this.elements.healthStand) {
            this.elements.healthStand.textContent = this.watchDataFresh && watch?.standHours !== undefined 
                ? watch.standHours 
                : '—';
        }
        if (this.elements.healthStandGoal) {
            this.elements.healthStandGoal.textContent = this.watchDataFresh && watch?.standGoal 
                ? `/${watch.standGoal} hrs` 
                : ' hrs';
        }
        
        // Watch Sensors
        this.updateWatchSensors(watch);
    }
    
    // Update Watch Sensors card
    updateWatchSensors(watch) {
        if (!this.elements.watchSensorsSection) return;
        
        if (this.watchDataFresh && watch) {
            this.elements.watchSensorsSection.style.display = 'block';
            
            // VO2 Max
            if (this.elements.vo2max) {
                this.elements.vo2max.textContent = watch.vo2Max ? watch.vo2Max.toFixed(1) : '—';
            }
            if (this.elements.vo2maxContext) {
                this.elements.vo2maxContext.textContent = watch.vo2MaxContext ? `(${watch.vo2MaxContext})` : '';
            }
            
            // Noise Level
            if (this.elements.noiseLevel) {
                this.elements.noiseLevel.textContent = watch.noiseLevel ? `${watch.noiseLevel} dB` : '—';
                this.elements.noiseLevel.classList.toggle('warning', watch.isNoiseExposureRisk);
            }
            if (this.elements.noiseWarning) {
                this.elements.noiseWarning.style.display = watch.isNoiseExposureRisk ? 'inline' : 'none';
            }
            
            // ECG
            if (this.elements.ecgResult) {
                this.elements.ecgResult.textContent = watch.lastECGResult || '—';
                this.elements.ecgResult.classList.toggle('warning', watch.lastECGResult?.includes('AFib'));
            }
            
            // Resting Calories
            if (this.elements.restingCalories) {
                this.elements.restingCalories.textContent = watch.restingCalories ? `${watch.restingCalories} kcal` : '—';
            }
            
            // Workout Stats
            if (this.elements.workoutStats) {
                if (watch.isWorkoutActive) {
                    this.elements.workoutStats.style.display = 'block';
                    if (this.elements.workoutAvgHr) {
                        this.elements.workoutAvgHr.textContent = watch.workoutHeartRateAvg ? `${watch.workoutHeartRateAvg} BPM` : '—';
                    }
                    if (this.elements.workoutMaxHr) {
                        this.elements.workoutMaxHr.textContent = watch.workoutHeartRateMax ? `${watch.workoutHeartRateMax} BPM` : '—';
                    }
                    if (this.elements.workoutCalories) {
                        this.elements.workoutCalories.textContent = watch.workoutCalories ? `${watch.workoutCalories} kcal` : '—';
                    }
                } else {
                    this.elements.workoutStats.style.display = 'none';
                }
            }
        } else {
            this.elements.watchSensorsSection.style.display = 'none';
        }
    }
    
    // ===== DEVICE TAB =====
    updateDeviceTab(data) {
        const { device, accessories, watch, motion, context } = data;
        
        // iPhone
        if (device) {
            // Battery
            if (this.elements.deviceBattery) {
                const icon = device.isCharging ? '⚡ ' : '';
                this.elements.deviceBattery.textContent = device.battery !== undefined ? `${icon}${device.battery}%` : '—';
            }
            
            // Network
            if (this.elements.deviceNetwork) {
                const netDisplay = device.wifiName ? `${device.networkType} (${device.wifiName})` : device.networkType;
                this.elements.deviceNetwork.textContent = netDisplay || '—';
            }
            
            // Thermal
            const thermalIcons = { 'nominal': '😊', 'fair': '😐', 'serious': '🥵', 'critical': '🔥' };
            if (this.elements.thermal) {
                const thermal = device.thermalState || 'unknown';
                this.elements.thermal.textContent = thermalIcons[thermal] 
                    ? `${thermalIcons[thermal]} ${thermal.charAt(0).toUpperCase() + thermal.slice(1)}`
                    : thermal;
            }
            
            // WiFi
            if (this.elements.wifi) this.elements.wifi.textContent = device.wifiName || '—';
            if (this.elements.wifiRow) this.elements.wifiRow.style.display = device.wifiName ? 'flex' : 'none';
            
            // Carrier
            if (this.elements.carrier) this.elements.carrier.textContent = device.cellCarrier || '—';
            if (this.elements.carrierRow) this.elements.carrierRow.style.display = device.cellCarrier ? 'flex' : 'none';
            
            // Model
            if (this.elements.model) this.elements.model.textContent = device.deviceModel || '—';
            
            // Dark Mode
            if (this.elements.darkMode) this.elements.darkMode.textContent = device.isDarkMode ? 'On' : 'Off';
            
            // Low Power
            if (this.elements.lowPowerRow) this.elements.lowPowerRow.style.display = device.isLowPowerMode ? 'flex' : 'none';
            
            // VPN
            if (this.elements.vpnRow) this.elements.vpnRow.style.display = device.isVPNConnected ? 'flex' : 'none';
            
            // CarPlay
            if (this.elements.carplayRow) this.elements.carplayRow.style.display = device.isCarPlayConnected ? 'flex' : 'none';
        }
        
        // Watch
        if (this.elements.watch) {
            if (this.watchDataFresh) {
                this.elements.watch.innerHTML = '<span style="color:#00c853;font-weight:bold;">● LIVE</span>';
            } else if (accessories?.watchConnected) {
                this.elements.watch.textContent = 'Connected';
            } else {
                this.elements.watch.textContent = 'Not Reachable';
            }
        }
        
        if (this.elements.watchStatusBadge) {
            this.elements.watchStatusBadge.textContent = this.watchDataFresh ? 'Live' : 'Offline';
            this.elements.watchStatusBadge.className = `ld-card-badge ${this.watchDataFresh ? 'watch' : ''}`;
        }
        
        if (this.elements.watchBattery) {
            if (this.watchDataFresh && watch?.watchBattery) {
                const charging = watch.isWatchCharging ? '⚡ ' : '';
                this.elements.watchBattery.textContent = `${charging}${watch.watchBattery}%`;
                if (this.elements.watchBatteryRow) this.elements.watchBatteryRow.style.display = 'flex';
            } else {
                if (this.elements.watchBatteryRow) this.elements.watchBatteryRow.style.display = 'none';
            }
        }
        
        if (this.elements.watchOS) {
            if (this.watchDataFresh && watch?.watchOS) {
                this.elements.watchOS.textContent = watch.watchOS;
                if (this.elements.watchOSRow) this.elements.watchOSRow.style.display = 'flex';
            } else {
                if (this.elements.watchOSRow) this.elements.watchOSRow.style.display = 'none';
            }
        }
        
        // Accessories
        if (this.elements.airpods) {
            if (accessories?.airpodsConnected) {
                const battery = accessories.airpodsBattery ? ` (${accessories.airpodsBattery}%)` : '';
                this.elements.airpods.textContent = `Connected${battery}`;
            } else {
                this.elements.airpods.textContent = 'Not Connected';
            }
        }
        
        if (this.elements.nearbyDevices) {
            this.elements.nearbyDevices.textContent = `${accessories?.nearbyDeviceCount ?? 0} devices`;
        }
        
        // Motion Sensors
        if (context) {
            if (this.elements.speed) {
                this.elements.speed.textContent = context.speed > 1 ? `${Math.round(context.speed)} mph` : 'Stationary';
            }
            if (this.elements.altitude) {
                this.elements.altitude.textContent = context.altitude !== undefined ? `${Math.round(context.altitude)} ft` : '—';
            }
        }
        
        if (motion) {
            if (this.elements.heading && motion.heading !== undefined) {
                const heading = Math.round(motion.heading);
                const direction = this.degreesToDirection(heading);
                this.elements.heading.textContent = `${heading}° ${direction}`;
            }
            
            if (this.elements.accel && motion.accelerometerX !== undefined) {
                const x = motion.accelerometerX?.toFixed(2) ?? '—';
                const y = motion.accelerometerY?.toFixed(2) ?? '—';
                const z = motion.accelerometerZ?.toFixed(2) ?? '—';
                this.elements.accel.textContent = `X:${x} Y:${y} Z:${z}`;
            }
            
            if (this.elements.gyro && motion.gyroX !== undefined) {
                const x = motion.gyroX?.toFixed(2) ?? '—';
                const y = motion.gyroY?.toFixed(2) ?? '—';
                const z = motion.gyroZ?.toFixed(2) ?? '—';
                this.elements.gyro.textContent = `X:${x} Y:${y} Z:${z}`;
            }
        }
    }
    
    // ===== CONTEXT TAB =====
    updateContextTab(data) {
        const { context, weather, nowPlaying } = data;
        
        // Schedule
        if (context) {
            if (this.elements.eventsToday) {
                this.elements.eventsToday.textContent = context.eventsToday ?? '—';
            }
            
            if (this.elements.nextEvent && this.elements.nextEventRow) {
                if (context.nextEventTitle) {
                    this.elements.nextEvent.textContent = `${context.nextEventTitle}`;
                    this.elements.nextEventRow.style.display = 'flex';
                } else {
                    this.elements.nextEventRow.style.display = 'none';
                }
            }
            
            if (this.elements.tasks) {
                const pending = context.pendingReminders ?? 0;
                const overdue = context.overdueReminders ?? 0;
                this.elements.tasks.textContent = overdue > 0 ? `${pending} (${overdue} overdue)` : pending.toString();
            }
            
            if (this.elements.timezone && data.device?.timezone) {
                const tz = data.device.timezone.replace(/_/g, ' ').split('/').pop() || data.device.timezone;
                this.elements.timezone.textContent = tz;
            }
        }
        
        // Weather
        if (weather) {
            if (this.elements.temp) {
                this.elements.temp.textContent = weather.temperature ? `${weather.temperature}°F` : '—°F';
            }
            if (this.elements.condition) {
                this.elements.condition.textContent = weather.condition || '—';
            }
            if (this.elements.feels) {
                this.elements.feels.textContent = weather.feelsLike ? `Feels like ${weather.feelsLike}°F` : '';
            }
            
            // Weather icon
            const condition = (weather.condition || '').toLowerCase();
            let weatherIcon = '☀️';
            if (condition.includes('rain')) weatherIcon = '🌧️';
            else if (condition.includes('snow')) weatherIcon = '❄️';
            else if (condition.includes('thunder')) weatherIcon = '⛈️';
            else if (condition.includes('cloud')) weatherIcon = '☁️';
            else if (condition.includes('partly')) weatherIcon = '⛅';
            else if (condition.includes('fog')) weatherIcon = '🌫️';
            if (this.elements.weatherIcon) this.elements.weatherIcon.textContent = weatherIcon;
            
            if (this.elements.humidity) this.elements.humidity.textContent = weather.humidity ? `${weather.humidity}%` : '—';
            if (this.elements.uv) this.elements.uv.textContent = weather.uvIndex !== undefined ? `${weather.uvIndex}` : '—';
            if (this.elements.wind) {
                this.elements.wind.textContent = weather.windSpeed ? `${weather.windSpeed} mph ${weather.windDirection || ''}` : '—';
            }
        }
        
        // Now Playing
        if (nowPlaying?.song) {
            if (this.elements.nowPlayingSection) this.elements.nowPlayingSection.style.display = 'block';
            if (this.elements.playStatus) this.elements.playStatus.textContent = nowPlaying.isPlaying ? '▶️' : '⏸️';
            if (this.elements.song) this.elements.song.textContent = nowPlaying.song || '—';
            if (this.elements.artist) this.elements.artist.textContent = nowPlaying.artist || '—';
        } else {
            if (this.elements.nowPlayingSection) this.elements.nowPlayingSection.style.display = 'none';
        }
    }
    
    // ===== HELPERS =====
    degreesToDirection(degrees) {
        const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const index = Math.round(degrees / 45) % 8;
        return directions[index];
    }
    
    formatDurationLong(seconds) {
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    showOnline(ageSeconds) {
        if (this.elements.statusDot) {
            this.elements.statusDot.classList.remove('offline');
            this.elements.statusDot.classList.add('online');
        }
        
        if (this.elements.statusText) {
            this.elements.statusText.textContent = 'Live';
        }
        
        if (this.elements.lastUpdate) {
            const ageText = ageSeconds < 60 
                ? `${ageSeconds}s ago`
                : `${Math.floor(ageSeconds / 60)}m ago`;
            this.elements.lastUpdate.textContent = ageText;
        }
    }
    
    showOffline(reason) {
        if (this.elements.statusDot) {
            this.elements.statusDot.classList.remove('online');
            this.elements.statusDot.classList.add('offline');
        }
        
        if (this.elements.statusText) {
            this.elements.statusText.textContent = 'Offline';
        }
        
        if (this.elements.lastUpdate) {
            this.elements.lastUpdate.textContent = reason || '—';
        }
    }
}

// Export singleton instance
export const liveDataManager = new LiveDataManager();
