<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Luke Hurd — Live Data</title>
    
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="container">
        <!-- Header -->
        <header class="header">
            <div class="header-title">
                <h1>Luke Hurd</h1>
                <div class="status-badge" id="status-badge">
                    <span class="status-dot"></span>
                    <span>Live</span>
                </div>
            </div>
            <div class="header-meta">
                <span class="last-update">Updated <span id="last-update">—</span></span>
            </div>
        </header>

        <section class="broadcast-bar" id="broadcast-bar">
            <div class="broadcast-bar-inner">
                <span class="broadcast-pill" id="broadcast-active">—</span>
                <span class="broadcast-meta" id="broadcast-sync">Sync #—</span>
                <span class="broadcast-meta" id="broadcast-watch">⌚ —</span>
            </div>
        </section>

        <!-- Devices Strip -->
        <section class="devices-strip">
            <div class="device-chip active" id="chip-iphone">
                <span class="chip-dot"></span>
                <span class="chip-icon">📱</span>
                <span class="chip-name">iPhone</span>
                <span class="chip-battery" id="iphone-battery">—%</span>
            </div>
            <div class="device-chip" id="chip-watch">
                <span class="chip-dot"></span>
                <span class="chip-icon">⌚</span>
                <span class="chip-name">Watch</span>
                <span class="chip-battery" id="watch-battery">—%</span>
            </div>
            <div class="device-chip" id="chip-airpods">
                <span class="chip-dot"></span>
                <span class="chip-icon">🎧</span>
                <span class="chip-name">AirPods</span>
            </div>
            <div class="device-chip" id="chip-glasses">
                <span class="chip-dot"></span>
                <span class="chip-icon">🕶️</span>
                <span class="chip-name">Glasses</span>
            </div>
        </section>

        <!-- Heart Rate Hero -->
        <section class="heart-section">
            <div class="heart-card">
                <div class="heart-visual">
                    <span class="heart-icon" id="heart-icon">❤️</span>
                    <div class="heart-data">
                        <span class="heart-value" id="heart-rate">—</span>
                        <span class="heart-unit">BPM</span>
                    </div>
                </div>
                <div class="heart-source-row">
                    <span class="hr-source source-none" id="hr-source"><span class="source-icon">—</span> Offline</span>
                    <span class="hr-latency" id="hr-latency">—</span>
                </div>
                <div class="heart-meta">
                    <div class="heart-stat">
                        <span class="stat-label">Resting</span>
                        <span class="stat-value" id="resting-hr">—</span>
                    </div>
                    <div class="heart-stat">
                        <span class="stat-label">HRV</span>
                        <span class="stat-value" id="hrv">— ms</span>
                    </div>
                    <div class="heart-stat">
                        <span class="stat-label">VO2 Max</span>
                        <span class="stat-value" id="vo2max">—</span>
                    </div>
                    <div class="heart-stat">
                        <span class="stat-label">Respiratory</span>
                        <span class="stat-value" id="respiratory-rate">— bpm</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- Activity Grid -->
        <section class="activity-section">
            <h2 class="section-title">Activity</h2>
            <div class="activity-grid">
                <div class="activity-card">
                    <span class="activity-icon">👟</span>
                    <span class="activity-value" id="steps">—</span>
                    <span class="activity-label">steps</span>
                    <div class="activity-progress">
                        <div class="progress-bar" id="steps-progress"></div>
                    </div>
                </div>
                <div class="activity-card">
                    <span class="activity-icon">🔥</span>
                    <span class="activity-value" id="calories">—</span>
                    <span class="activity-label">calories</span>
                    <div class="activity-progress">
                        <div class="progress-bar calories" id="calories-progress"></div>
                    </div>
                </div>
                <div class="activity-card">
                    <span class="activity-icon">⏱️</span>
                    <span class="activity-value" id="exercise">—</span>
                    <span class="activity-label">min exercise</span>
                    <div class="activity-progress">
                        <div class="progress-bar exercise" id="exercise-progress"></div>
                    </div>
                </div>
                <div class="activity-card">
                    <span class="activity-icon">🧍</span>
                    <span class="activity-value" id="stand-hours">—</span>
                    <span class="activity-label">stand hours</span>
                    <div class="activity-progress">
                        <div class="progress-bar stand" id="stand-progress"></div>
                    </div>
                </div>
                <div class="activity-card">
                    <span class="activity-icon">📍</span>
                    <span class="activity-value" id="distance">—</span>
                    <span class="activity-label">miles</span>
                </div>
                <div class="activity-card">
                    <span class="activity-icon">🪜</span>
                    <span class="activity-value" id="flights">—</span>
                    <span class="activity-label">flights</span>
                </div>
            </div>
        </section>

        <!-- Nutrition -->
        <section class="data-section" id="section-nutrition">
            <h2 class="section-title">🥕 Nutrition</h2>
            <div class="nutrition-summary">
                <div class="nutrition-hero">
                    <span class="nutrition-cal" id="nutrition-calories">—</span>
                    <span class="nutrition-cal-label">kcal today</span>
                </div>
                <div class="nutrition-macros">
                    <span class="macro-pill" id="nutrition-protein">P —g</span>
                    <span class="macro-pill" id="nutrition-carbs">C —g</span>
                    <span class="macro-pill" id="nutrition-fat">F —g</span>
                </div>
                <p class="nutrition-sub" id="nutrition-meal-count">—</p>
            </div>
            <div class="meal-list" id="nutrition-meals"></div>
        </section>

        <!-- Sleep (HealthKit stages) -->
        <section class="data-section" id="section-sleep">
            <h2 class="section-title">😴 Sleep</h2>
            <div class="data-grid cols-4">
                <div class="data-item highlight">
                    <span class="data-label">Score</span>
                    <span class="data-value" id="sleep-score">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Total</span>
                    <span class="data-value" id="sleep-total">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Deep</span>
                    <span class="data-value" id="sleep-deep">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">REM</span>
                    <span class="data-value" id="sleep-rem">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Light</span>
                    <span class="data-value" id="sleep-light">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Efficiency</span>
                    <span class="data-value" id="sleep-efficiency">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Sleep Focus</span>
                    <span class="data-value" id="sleep-focus">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Goal / Weekly avg</span>
                    <span class="data-value" id="sleep-goals">—</span>
                </div>
            </div>
        </section>

        <!-- Weather Section -->
        <section class="data-section">
            <h2 class="section-title">🌤️ Weather</h2>
            <div class="data-grid cols-4">
                <div class="data-item">
                    <span class="data-label">Temperature</span>
                    <span class="data-value" id="weather-temp">—°F</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Feels Like</span>
                    <span class="data-value" id="weather-feels">—°F</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Condition</span>
                    <span class="data-value" id="weather-condition">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Humidity</span>
                    <span class="data-value" id="weather-humidity">—%</span>
                </div>
                <div class="data-item">
                    <span class="data-label">UV Index</span>
                    <span class="data-value" id="weather-uv">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Wind</span>
                    <span class="data-value" id="weather-wind">— mph</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Wind Dir</span>
                    <span class="data-value" id="weather-wind-dir">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">AQI</span>
                    <span class="data-value" id="weather-aqi">—</span>
                </div>
            </div>
        </section>

        <!-- Environment -->
        <section class="data-section">
            <h2 class="section-title">🔊 Environment</h2>
            <div class="data-grid cols-4">
                <div class="data-item highlight">
                    <span class="data-label">📍 Near</span>
                    <span class="data-value" id="nearest-city">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Noise Level</span>
                    <span class="data-value" id="noise">— dB</span>
                    <span class="data-warning" id="noise-warning"></span>
                </div>
                <div class="data-item">
                    <span class="data-label">Activity</span>
                    <span class="data-value" id="activity-type">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Speed</span>
                    <span class="data-value" id="context-speed">— mph</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Altitude</span>
                    <span class="data-value" id="context-altitude">— ft</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Floor</span>
                    <span class="data-value" id="context-floor">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Headphone dB</span>
                    <span class="data-value" id="headphone-audio">— dB</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Is Moving</span>
                    <span class="data-value" id="is-moving">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Heading</span>
                    <span class="data-value" id="heading">—°</span>
                </div>
            </div>
        </section>

        <!-- Mobility Metrics -->
        <section class="data-section">
            <h2 class="section-title">🚶 Mobility Metrics</h2>
            <div class="data-grid cols-4">
                <div class="data-item">
                    <span class="data-label">Walking Speed</span>
                    <span class="data-value" id="walking-speed">— mph</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Running Speed</span>
                    <span class="data-value" id="running-speed">— mph</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Step Length</span>
                    <span class="data-value" id="step-length">— in</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Asymmetry</span>
                    <span class="data-value" id="walking-asymmetry">—%</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Double Support</span>
                    <span class="data-value" id="double-support">—%</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Stair Up</span>
                    <span class="data-value" id="stair-up">— fl/min</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Stair Down</span>
                    <span class="data-value" id="stair-down">— fl/min</span>
                </div>
                <div class="data-item">
                    <span class="data-label">6-Min Walk</span>
                    <span class="data-value" id="six-min-walk">— m</span>
                </div>
            </div>
        </section>

        <!-- Motion Sensors -->
        <section class="data-section">
            <h2 class="section-title">📐 Motion Sensors</h2>
            <div class="data-grid cols-3">
                <div class="data-item">
                    <span class="data-label">Pitch</span>
                    <span class="data-value" id="motion-pitch">—°</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Roll</span>
                    <span class="data-value" id="motion-roll">—°</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Yaw</span>
                    <span class="data-value" id="motion-yaw">—°</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Accel X</span>
                    <span class="data-value" id="accel-x">— g</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Accel Y</span>
                    <span class="data-value" id="accel-y">— g</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Accel Z</span>
                    <span class="data-value" id="accel-z">— g</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Gyro X</span>
                    <span class="data-value" id="gyro-x">— rad/s</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Gyro Y</span>
                    <span class="data-value" id="gyro-y">— rad/s</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Gyro Z</span>
                    <span class="data-value" id="gyro-z">— rad/s</span>
                </div>
            </div>
        </section>

        <!-- Calendar & Reminders -->
        <section class="data-section">
            <h2 class="section-title">📅 Context</h2>
            <div class="data-grid cols-4">
                <div class="data-item">
                    <span class="data-label">Events Today</span>
                    <span class="data-value" id="events-today">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">In Meeting</span>
                    <span class="data-value" id="in-meeting">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Meeting Ends In</span>
                    <span class="data-value" id="meeting-ends">— min</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Next Event In</span>
                    <span class="data-value" id="next-event-in">— min</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Next Duration</span>
                    <span class="data-value" id="next-event-duration">— min</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Reminders</span>
                    <span class="data-value" id="pending-reminders">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Overdue</span>
                    <span class="data-value" id="overdue-reminders">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Sleep (HK today)</span>
                    <span class="data-value" id="sleep-hours">— hrs</span>
                </div>
                <div class="data-item span-2">
                    <span class="data-label">Calendars</span>
                    <span class="data-value data-value-small" id="calendar-names">—</span>
                </div>
                <div class="data-item span-2">
                    <span class="data-label">Next reminder</span>
                    <span class="data-value data-value-small" id="next-reminder">—</span>
                </div>
            </div>
        </section>

        <!-- Device Status -->
        <section class="data-section">
            <h2 class="section-title">📱 Device</h2>
            <div class="data-grid cols-4">
                <div class="data-item">
                    <span class="data-label">Model</span>
                    <span class="data-value" id="device-model">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">iOS Version</span>
                    <span class="data-value" id="ios-version">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Battery</span>
                    <span class="data-value" id="device-battery">—%</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Charging</span>
                    <span class="data-value" id="device-charging">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Thermal</span>
                    <span class="data-value" id="thermal-state">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Low Power</span>
                    <span class="data-value" id="low-power">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Network</span>
                    <span class="data-value" id="network-type">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Carrier</span>
                    <span class="data-value" id="carrier">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Brightness</span>
                    <span class="data-value" id="brightness">—%</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Volume</span>
                    <span class="data-value" id="volume">—%</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Dark Mode</span>
                    <span class="data-value" id="dark-mode">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">VPN</span>
                    <span class="data-value" id="vpn-connected">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">CarPlay</span>
                    <span class="data-value" id="carplay">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Timezone</span>
                    <span class="data-value" id="timezone">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Storage</span>
                    <span class="data-value" id="storage">— GB</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Uptime</span>
                    <span class="data-value" id="uptime">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">On call</span>
                    <span class="data-value" id="on-call">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Hotspot</span>
                    <span class="data-value" id="hotspot">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Radio</span>
                    <span class="data-value" id="radio-tech">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">SpO₂</span>
                    <span class="data-value" id="health-spo2">—</span>
                </div>
            </div>
        </section>

        <!-- Watch Data -->
        <section class="data-section">
            <h2 class="section-title">⌚ Apple Watch</h2>
            <div class="data-grid cols-4">
                <div class="data-item">
                    <span class="data-label">Model</span>
                    <span class="data-value" id="watch-model">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">watchOS</span>
                    <span class="data-value" id="watch-os">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Battery</span>
                    <span class="data-value" id="watch-batt">—%</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Charging</span>
                    <span class="data-value" id="watch-charging">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Workout Active</span>
                    <span class="data-value" id="workout-active">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Workout Type</span>
                    <span class="data-value" id="workout-type">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Duration</span>
                    <span class="data-value" id="workout-duration">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Avg HR</span>
                    <span class="data-value" id="workout-hr-avg">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Max HR</span>
                    <span class="data-value" id="workout-hr-max">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Last ECG</span>
                    <span class="data-value" id="last-ecg">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">VO2 Context</span>
                    <span class="data-value" id="vo2-context">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Resting Cal</span>
                    <span class="data-value" id="resting-cal">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Goals (stand / ex / move)</span>
                    <span class="data-value" id="watch-goals">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Workout distance</span>
                    <span class="data-value" id="workout-distance">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Last ECG date</span>
                    <span class="data-value" id="last-ecg-date">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">AFib burden</span>
                    <span class="data-value" id="afib-burden">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Fall detection</span>
                    <span class="data-value" id="fall-detection">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Watch updated</span>
                    <span class="data-value" id="watch-last-update">—</span>
                </div>
            </div>
        </section>

        <!-- Accessories -->
        <section class="data-section">
            <h2 class="section-title">🔌 Accessories</h2>
            <div class="data-grid cols-4">
                <div class="data-item">
                    <span class="data-label">AirPods</span>
                    <span class="data-value" id="airpods-status">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Glasses</span>
                    <span class="data-value" id="glasses-conn">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Streaming</span>
                    <span class="data-value" id="glasses-stream">—</span>
                </div>
                <div class="data-item">
                    <span class="data-label">Nearby BT</span>
                    <span class="data-value" id="nearby-bt">—</span>
                </div>
            </div>
            <div class="nearby-devices-list" id="nearby-devices-list"></div>
        </section>

        <!-- Now Playing + streaming -->
        <section class="data-section">
            <h2 class="section-title">🎵 Now Playing</h2>
            <div class="media-card" id="media-card">
                <span class="media-icon">🎵</span>
                <div class="media-info">
                    <span class="media-song" id="media-song">Nothing playing</span>
                    <span class="media-artist" id="media-artist"></span>
                    <span class="media-album" id="media-album"></span>
                    <div class="media-progress-bar">
                        <div class="media-progress" id="media-progress"></div>
                    </div>
                    <span class="media-time" id="media-time"></span>
                </div>
                <span class="media-status" id="media-status"></span>
            </div>
        </section>

        <section class="data-section" id="section-ambient">
            <h2 class="section-title">🎙️ Ambient (Shazam)</h2>
            <div class="media-card subtle" id="ambient-card">
                <span class="media-icon">✨</span>
                <div class="media-info">
                    <span class="media-song" id="ambient-song">—</span>
                    <span class="media-artist" id="ambient-artist"></span>
                    <span class="media-album subtle-text" id="ambient-genre"></span>
                </div>
            </div>
        </section>

        <section class="data-section" id="section-music-lib">
            <h2 class="section-title">🎼 Music Library</h2>
            <div class="data-grid cols-4">
                <div class="data-item"><span class="data-label">Songs</span><span class="data-value" id="lib-songs">—</span></div>
                <div class="data-item"><span class="data-label">Albums</span><span class="data-value" id="lib-albums">—</span></div>
                <div class="data-item"><span class="data-label">Artists</span><span class="data-value" id="lib-artists">—</span></div>
                <div class="data-item"><span class="data-label">Playlists</span><span class="data-value" id="lib-playlists">—</span></div>
                <div class="data-item span-4"><span class="data-label">Last added</span><span class="data-value data-value-small" id="lib-last">—</span></div>
            </div>
        </section>

        <section class="data-section" id="section-spotify">
            <h2 class="section-title">🎧 Spotify</h2>
            <div class="media-card subtle" id="spotify-card">
                <span class="media-icon">🎧</span>
                <div class="media-info">
                    <span class="media-song" id="spotify-track">—</span>
                    <span class="media-artist" id="spotify-artist"></span>
                    <span class="media-album subtle-text" id="spotify-device"></span>
                </div>
            </div>
            <div class="data-grid cols-4 spotify-meta">
                <div class="data-item"><span class="data-label">User</span><span class="data-value" id="spotify-user">—</span></div>
                <div class="data-item"><span class="data-label">Plan</span><span class="data-value" id="spotify-plan">—</span></div>
                <div class="data-item"><span class="data-label">Playlists</span><span class="data-value" id="spotify-playlists">—</span></div>
                <div class="data-item"><span class="data-label">Saved tracks</span><span class="data-value" id="spotify-saved">—</span></div>
            </div>
        </section>

        <section class="data-section" id="section-homekit">
            <h2 class="section-title">🏠 HomeKit</h2>
            <div class="data-grid cols-4">
                <div class="data-item"><span class="data-label">Homes</span><span class="data-value" id="hk-homes">—</span></div>
                <div class="data-item"><span class="data-label">Primary</span><span class="data-value" id="hk-primary">—</span></div>
                <div class="data-item"><span class="data-label">Accessories</span><span class="data-value" id="hk-accessories">—</span></div>
                <div class="data-item"><span class="data-label">Reachable</span><span class="data-value" id="hk-reachable">—</span></div>
                <div class="data-item"><span class="data-label">Rooms</span><span class="data-value" id="hk-rooms">—</span></div>
                <div class="data-item"><span class="data-label">Scenes</span><span class="data-value" id="hk-scenes">—</span></div>
                <div class="data-item span-4"><span class="data-label">Types</span><span class="data-value data-value-small" id="hk-types">—</span></div>
            </div>
        </section>

        <section class="data-section" id="section-pulse">
            <h2 class="section-title">📡 Pulse &amp; signals</h2>
            <div class="data-grid cols-4">
                <div class="data-item"><span class="data-label">Focus</span><span class="data-value" id="pulse-focus">—</span></div>
                <div class="data-item"><span class="data-label">Biometric</span><span class="data-value" id="pulse-bio">—</span></div>
                <div class="data-item"><span class="data-label">Wi‑Fi SSID</span><span class="data-value" id="pulse-ssid">—</span></div>
                <div class="data-item"><span class="data-label">Proximity</span><span class="data-value" id="pulse-prox">—</span></div>
                <div class="data-item"><span class="data-label">Photo count</span><span class="data-value" id="pulse-photos">—</span></div>
                <div class="data-item"><span class="data-label">Contacts</span><span class="data-value" id="pulse-contacts">—</span></div>
            </div>
        </section>

        <section class="data-section" id="section-lan">
            <h2 class="section-title">🌐 Local network &amp; speech</h2>
            <div class="data-grid cols-3">
                <div class="data-item"><span class="data-label">LAN devices</span><span class="data-value" id="lan-count">—</span></div>
                <div class="data-item"><span class="data-label">Hostname</span><span class="data-value" id="lan-host">—</span></div>
                <div class="data-item"><span class="data-label">UWB</span><span class="data-value" id="ni-supported">—</span></div>
                <div class="data-item span-3"><span class="data-label">Bonjour</span><span class="data-value data-value-small" id="lan-services">—</span></div>
                <div class="data-item span-3"><span class="data-label">Speech</span><span class="data-value data-value-small" id="speech-snippet">—</span></div>
            </div>
        </section>

        <!-- Health insights (from iOS payload) -->
        <section class="insights-section" id="section-insights">
            <h2 class="section-title">📊 Health insights <span class="section-hint">(from app)</span></h2>
            <div class="insights-grid" id="insights-summary"></div>
            <details class="insights-details">
                <summary>Daily series (steps, HR, sleep…)</summary>
                <div class="insights-series" id="insights-series"></div>
            </details>
        </section>

        <!-- Averages -->
        <section class="averages-section">
            <h2 class="section-title">📊 Server averages <span class="section-hint">(history)</span></h2>
            <div class="averages-grid">
                <div class="avg-card">
                    <span class="avg-period">Today</span>
                    <div class="avg-row">
                        <span class="avg-label">Heart Rate</span>
                        <span class="avg-value" id="avg-hr-today">—</span>
                    </div>
                    <div class="avg-row">
                        <span class="avg-label">Steps</span>
                        <span class="avg-value" id="avg-steps-today">—</span>
                    </div>
                </div>
                <div class="avg-card">
                    <span class="avg-period">This Week</span>
                    <div class="avg-row">
                        <span class="avg-label">Heart Rate</span>
                        <span class="avg-value" id="avg-hr-week">—</span>
                    </div>
                    <div class="avg-row">
                        <span class="avg-label">Steps</span>
                        <span class="avg-value" id="avg-steps-week">—</span>
                    </div>
                </div>
                <div class="avg-card">
                    <span class="avg-period">All Time</span>
                    <div class="avg-row">
                        <span class="avg-label">Heart Rate</span>
                        <span class="avg-value" id="avg-hr-alltime">—</span>
                    </div>
                    <div class="avg-row">
                        <span class="avg-label">Days Tracked</span>
                        <span class="avg-value" id="days-tracked">—</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- Interact Section -->
        <section class="interact-section">
            <h2 class="section-title">🎮 Interact</h2>
            <p class="interact-description">Send a signal or a short note (100 chars)</p>
            <div class="interact-buttons">
                <button class="interact-btn" id="btn-ping-phone" data-command="ping_phone">
                    <span class="btn-icon">📳</span>
                    <span class="btn-text">Ping Phone</span>
                </button>
                <button class="interact-btn" id="btn-ping-watch" data-command="ping_watch">
                    <span class="btn-icon">⌚</span>
                    <span class="btn-text">Ping Watch</span>
                </button>
                <button class="interact-btn" id="btn-request-photo" data-command="request_photo">
                    <span class="btn-icon">📸</span>
                    <span class="btn-text">Request Photo</span>
                </button>
            </div>
            <div class="interact-custom">
                <label for="custom-message">Send a short message</label>
                <div class="custom-input-row">
                    <input type="text" id="custom-message" maxlength="100" placeholder="Tell Luke something..." />
                    <button class="interact-btn small" id="btn-custom" data-command="custom_notify">
                        <span class="btn-icon">💬</span>
                        <span class="btn-text">Send</span>
                    </button>
                </div>
                <div class="char-counter" id="char-counter">0 / 100</div>
            </div>
            <div class="interact-status" id="interact-status"></div>
        </section>

        <!-- Glasses POV (below the fold) -->
        <section class="data-section pov-below-fold">
            <details class="pov-details">
                <summary>🕶️ Glasses POV snapshot</summary>
                <div class="pov-card compact">
                    <div class="pov-frame compact-frame">
                        <img id="pov-image" src="" alt="Luke's POV">
                        <div class="pov-placeholder" id="pov-placeholder">
                            <span class="pov-placeholder-icon">👁️</span>
                            <span>No POV available</span>
                        </div>
                    </div>
                    <div class="pov-footer">
                        <span id="pov-timestamp">—</span>
                    </div>
                </div>
            </details>
        </section>

        <!-- Raw JSON Debug -->
        <section class="data-section">
            <h2 class="section-title">🔧 Raw Data</h2>
            <details>
                <summary>View JSON Payload</summary>
                <pre id="raw-json" class="raw-json"></pre>
            </details>
        </section>

        <!-- Footer -->
        <footer class="footer">
            <p>Live data from Luke's personal devices</p>
            <a href="/">lukehurd.com</a>
        </footer>
    </div>

    <script src="dashboard.js"></script>
</body>
</html>
