<?php
header('Content-Type: text/plain');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
	$input = json_decode(file_get_contents('php://input'), true);
	
	// Also support form data for testing
	if (!$input) {
		$input = $_POST;
	}
	
	if (isset($input['command'])) {
		$command = $input['command'];
		$args = isset($input['args']) ? $input['args'] : [];
		
		switch($command) {
			case 'about':
				echo "
My extended reality (and related) work for brands like National Geographic and NASA has been featured on the Today Show, Good Morning America, NBC News and BBC. I have been interviewed for AdWeek, [[!;;;;https://www.forbes.com/sites/moinroberts-islam/2024/10/29/meta-orion-ar-glasses-a-hands-on-deep-dive-for-creative-industries/]Forbes], The New York Times, LBB, The Drum, and countless others.

I've been on podcasts like [[!;;;;https://www.youtube.com/watch?v=Bod_wdN4Sfk]AdWeek's Metaverse Marketing], [[!;;;;https://www.youtube.com/watch?v=NoiNCxcx3n0]Meta For Business] and several others.

Some of my more documented work has been for Meta and their partnerships with brands like Coachella. You can see the behind-the-scenes video of the making of my work with them [[!;;;;https://www.youtube.com/watch?v=RsR3wLgIQKI]here], [[!;;;;https://www.youtube.com/watch?v=POlvvRue4-c]here] and here, as well as here. It was quite an honor to be the first XR artist named on-field alongside the other sculpture work and I've continued to do [[!;;;;https://www.youtube.com/watch?v=TkMk_CvIwL0]work for them] ever since.

I am a frequent panelist and [[!;;;;https://www.youtube.com/watch?v=2Vq48UKavfc]speaker] at events like Advertising Week and Augmented World Expo and frequently touch on the impact of human-centered design and creative strategy (or lack there of) in spaces like AR and AI. You can view a few of my talks and panels [[!;;;;https://www.youtube.com/watch?v=jFK32yOQWxg]here], [[!;;;;https://www.youtube.com/watch?v=3sDJWMp0ldY]here], [[!;;;;https://www.youtube.com/watch?v=b6QABi5ZGxI]here] here and [[!;;;;https://www.youtube.com/watch?v=Ra3tu5xPo1A]here].

Featured work examples:
• [[!;;;;https://www.youtube.com/watch?v=K25MKjNH1Ks]National Geographic Dinosaurs BTS]
• [[!;;;;https://www.youtube.com/watch?v=XO4fzG3948M]National Geographic Mars AR]
• [[!;;;;https://www.youtube.com/watch?v=Hm9nx5eZ2TM]National Geographic Everest AR]
• [[!;;;;https://www.youtube.com/watch?v=PVxQmASy5qg]National Geographic Earth Day AR]
• [[!;;;;https://www.youtube.com/watch?v=PSEej76-XfI]NASA Mars AR BTS]

On top of all of that, I just *make stuff* and like to dabble in all
forms of expression. Most of the time I just [[!;;;;https://www.youtube.com/watch?v=gVfUr-NUyVQ]screw around].
";
				break;
				
			case 'contact':
				echo "
╔══════════════════════════════════╗
║              CONTACT             ║
╚══════════════════════════════════╝


The 1997 film 'Contact' follows scientist Ellie Arroway (Jodie Foster) as she
uncovers a mysterious signal from space containing blueprints for an advanced
machine. Her journey blends science, wonder, and the unknown as she faces
questions about belief, discovery, and humanity's place in the universe.

The DVD can be [[!;;;;https://www.amazon.com/Contact-Blu-ray-Jodie-Foster/dp/B001AQT0RC/ref=sr_1_1?crid=2E081X9NM329Z&dib=eyJ2IjoiMSJ9.b-BqMMlF-t5b9XvC1xJ8PvwWefKpcdr9RdYuCn3Dwaed8xSPEY69Hi1x7wk6uGFzEpyEudiKvcZ0QikQ4JphB74-xpY4h_oqfmsSqCt0a12lXaGKS5PRQAOPr5RwY6z224YFUzX3pa-xGqZv0ponittOS5ew3t1Ib_7bB-QY3IiZCtpcz7NR8svYclReT0conRFXvjcMOKreNqwxZnpAV3H6Atrw2uQEgn4J7a4xi-k.ZxkoQpZ06FSFFdgsFOrVTJ0o-eyFxRp9EkG6hcatf80&dib_tag=se&&qid=1734153863]purchased here].

Oh, if you're here to find a way to contact Luke Hurd, please try one of these methods:

• [[!;;;;https://www.instagram.com/lukehurd/]Instagram - (DM)]
• [[!;;;;https://www.threads.net/@lukehurd]Threads - (DM)]
• [[!;;;;https://bsky.app/profile/lukehurd.bsky.social]Bluesky]
• [[!;;;;https://www.linkedin.com/in/lukehurd/]LinkedIn]
";
				break;
				
			case 'projects':
				echo "
╔══════════════════════════════════╗
║  Featured Projects & Experience  ║
╚══════════════════════════════════╝

[[;yellow;]Mixed Reality & AR/VR:]
• Meta Spark AR Platform - Official Curriculum Instructor & Certification Creator
• Coachella Music Festival - On-site XR Artist
• National Geographic, NASA, Disney - AR/VR Experience Production

[[;green;]Brand Campaign Work:]
• Intel, Microsoft, Meta, Coca-Cola, Ford, Mazda, Wendy's, Dell, EMI
• Bayer, Sonic, Bose, Cargill, Pratt & Whitney, John Deere, Kansas City Chiefs
• Wingstop, Dairy Queen, Hershey's, Applebee's, Spirit Airlines, Coleman
• Noodles & Company, Miller's Ale House, Sunny Delight, Dice

[[;blue;]Interactive Installations:]
• Physical interactive installations to fully virtual environments
• Award-winning interactive content for global brands
• Immersive spatial experiences and social activations
";
				break;
				
			case 'resume':
				echo "
╔══════════════════════════════════╗
║            resume.txt            ║
╚══════════════════════════════════╝

[[;cyan;]LUKE HURD]
Director of XD (Innovation) | Immersive Tech Specialist
Kansas City, MO

[[;yellow;]EXPERIENCE:]

[[;white;]Director of XD (Innovation)] — VML + WPP
2021 - Present
Leading spatial computing and innovation strategy for global brands including Intel, Meta, Coca-Cola, Microsoft, Ford, and Wendy's.

[[;white;]Independent Artist & Consultant]
2019 - Present
AR/VR experiences for Meta, Coachella, Disney, National Geographic, NASA. Creator of Meta Spark AR official curriculum and certification programs.

[[;white;]Innovation Director] — Signal Theory
2019 - 2021
Led emerging technology initiatives for Bayer, Sonic, Bose, Cargill, and John Deere.

[[;white;]Director of Integrated Production] — Barkley
2018 - 2019
Managed interactive production for Wingstop, Dairy Queen, Hershey's, Applebee's.

[[;white;]Director of Technology & Innovation] — 40Digits
2012 - 2017
Directed technical innovation for Noodles & Company, Hershey's, Sunny D, Dice.

[[;yellow;]SPECIALTIES:]
AR/VR Development • Spatial Computing • Creative Technology
Interactive Installations • AI Integration • Innovation Strategy

[[;green;]→ Download full resume:] [[!;;;;https://lukehurd.com/resume.pdf]lukehurd.com/resume.pdf]
[[;green;]→ LinkedIn:] [[!;;;;https://www.linkedin.com/in/lukehurd/]linkedin.com/in/lukehurd]
";
				break;
				
			case 'greeting':
				// Universal greeting handler - consolidates hello, hi, hey, howdy, morning, etc.
				$greetingType = isset($args[0]) ? $args[0] : 'hello';
				$userName = isset($args[1]) ? $args[1] : '';
				
				if ($userName) {
					echo "Hello, " . $userName . "! Welcome to LUKEHURD.COM.\nType \"help\" to see some commands.";
				} else {
					echo "Hello! Welcome to LUKEHURD.COM.\nType \"help\" to see some commands.";
				}
				break;
				
			case 'help':
				// Universal help handler - consolidates help, ?, menu
				echo "
Basic Commands:
==================
hello [name]    - Say hello
about           - About Luke Hurd
contact         - Contact information
projects        - View projects & experience
resume          - Display full resume

File System:
==================
ls [-a] [-l]    - List directory contents
cd <dir>        - Change directory
pwd             - Print working directory
cat <file>      - Display file contents
tree [path]     - Show directory tree
touch <file>    - Create a new file
mkdir <dir>     - Create a new directory
rm <file>       - Remove a file
rmdir <dir>     - Remove an empty directory
filesystem      - Manage filesystem (reset, info)

System Utilities:
==================
date            - Show current date/time
whoami          - Display user information
uptime          - Show server uptime and stats
ps              - List running processes
env             - Show environment variables
ifconfig        - Network interface configuration
ping [host]     - Ping a host

Fun Stuff:
==================
hack / adventure - Play a Hackers-themed text adventure game!
too many secrets - Play a Sneakers-themed text adventure game!
fortune         - Display a random programming quote
session         - View/manage persistent session info

[[;yellow;]Tip: Files you create persist across visits! Use 'filesystem info' for details.]
";
				break;
				
			case 'echo':
				// Simple echo command
				if (empty($args)) {
					echo "";
				} else {
					echo implode(' ', $args);
				}
				break;
				
			case 'weather':
				// Weather command with simulated data
				$city = isset($args[0]) ? $args[0] : 'San Francisco';
				
				// Simulate some processing time and then generate fake weather
				$temps = [68, 72, 75, 71, 69, 73];
				$conditions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Rainy', 'Foggy'];
				$temp = $temps[array_rand($temps)];
				$condition = $conditions[array_rand($conditions)];
				$humidity = rand(60, 89);
				
				echo "Weather in " . $city . ":\nTemperature: [[;cyan;]" . $temp . "°F]\nConditions: [[;green;]" . $condition . "]\nHumidity: [[;blue;]" . $humidity . "%]";
				break;
				
			case 'date':
				// Server-side date/time
				$formatted = date('l, F j, Y g:i:s A T');
				echo "[[;cyan;]Current Date/Time:]\n[[;white;]" . $formatted . "]";
				break;
				
			case 'whoami':
				// Comprehensive user fingerprinting - server side data
				$clientData = isset($args[0]) ? json_decode($args[0], true) : [];
				
				// Get IP Address (handle proxies)
				$ip = $_SERVER['REMOTE_ADDR'] ?? '';
				if (isset($_SERVER['HTTP_X_FORWARDED_FOR'])) {
					$ip = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'])[0];
				} elseif (isset($_SERVER['HTTP_X_REAL_IP'])) {
					$ip = $_SERVER['HTTP_X_REAL_IP'];
				}
				$ip = trim($ip);
				
				// Handle localhost/local IPs
				$isLocalIP = ($ip === '::1' || $ip === '127.0.0.1' || strpos($ip, '192.168.') === 0 || strpos($ip, '10.') === 0);
				if ($isLocalIP) {
					$ip = $ip . ' (local)';
				}
				
				// Parse User Agent
				$ua = $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown';
				
				// Extract browser info from UA
				$browser = 'Unknown';
				$browserVersion = '';
				if (preg_match('/Firefox\/([0-9.]+)/', $ua, $m)) {
					$browser = 'Firefox';
					$browserVersion = $m[1];
				} elseif (preg_match('/Edg\/([0-9.]+)/', $ua, $m)) {
					$browser = 'Edge';
					$browserVersion = $m[1];
				} elseif (preg_match('/Chrome\/([0-9.]+)/', $ua, $m)) {
					$browser = 'Chrome';
					$browserVersion = $m[1];
				} elseif (preg_match('/Safari\/([0-9.]+)/', $ua, $m) && !preg_match('/Chrome/', $ua)) {
					$browser = 'Safari';
					if (preg_match('/Version\/([0-9.]+)/', $ua, $v)) {
						$browserVersion = $v[1];
					}
				}
				
				// Extract OS
				$os = 'Unknown';
				if (preg_match('/Windows NT 10/', $ua)) $os = 'Windows 10/11';
				elseif (preg_match('/Windows NT 6.3/', $ua)) $os = 'Windows 8.1';
				elseif (preg_match('/Windows NT 6.2/', $ua)) $os = 'Windows 8';
				elseif (preg_match('/Windows NT 6.1/', $ua)) $os = 'Windows 7';
				elseif (preg_match('/Mac OS X ([0-9_]+)/', $ua, $m)) $os = 'macOS ' . str_replace('_', '.', $m[1]);
				elseif (preg_match('/Android ([0-9.]+)/', $ua, $m)) $os = 'Android ' . $m[1];
				elseif (preg_match('/iPhone OS ([0-9_]+)/', $ua, $m)) $os = 'iOS ' . str_replace('_', '.', $m[1]);
				elseif (preg_match('/Linux/', $ua)) $os = 'Linux';
				
				// Get other headers
				$acceptLang = $_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? 'Unknown';
				$primaryLang = explode(',', $acceptLang)[0];
				$acceptEncoding = $_SERVER['HTTP_ACCEPT_ENCODING'] ?? 'Unknown';
				$connection = $_SERVER['HTTP_CONNECTION'] ?? 'Unknown';
				$referer = $_SERVER['HTTP_REFERER'] ?? 'Direct visit';
				$dnt = $_SERVER['HTTP_DNT'] ?? 'Not set';
				
				// Server time
				$serverTime = date('Y-m-d H:i:s T');
				
				// Try to get geolocation (using ip-api.com - free, no key needed)
				// Skip for local IPs
				$geoData = null;
				if (!$isLocalIP) {
					$cleanIp = trim(str_replace(' (local)', '', $ip));
					$geoUrl = "http://ip-api.com/json/" . $cleanIp . "?fields=status,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,mobile,proxy,hosting";
					$geoContext = stream_context_create(['http' => ['timeout' => 3]]);
					$geoResponse = @file_get_contents($geoUrl, false, $geoContext);
					if ($geoResponse) {
						$geoData = json_decode($geoResponse, true);
					}
				}
				
				// Build output
				$output = "
[[;#6bcb77;]> NETWORK IDENTITY]
[[;cyan;]  IP Address:      ][[;white;]" . $ip . "]";

				if ($geoData && $geoData['status'] === 'success') {
					$output .= "
[[;cyan;]  Location:        ][[;white;]" . $geoData['city'] . ", " . $geoData['regionName'] . ", " . $geoData['country'] . "]
[[;cyan;]  Coordinates:     ][[;white;]" . $geoData['lat'] . ", " . $geoData['lon'] . "]
[[;cyan;]  Timezone:        ][[;white;]" . $geoData['timezone'] . "]
[[;cyan;]  ISP:             ][[;white;]" . $geoData['isp'] . "]
[[;cyan;]  Organization:    ][[;white;]" . $geoData['org'] . "]
[[;cyan;]  ASN:             ][[;white;]" . $geoData['as'] . "]
[[;cyan;]  Mobile Network:  ][[;white;]" . ($geoData['mobile'] ? 'Yes' : 'No') . "]
[[;cyan;]  Proxy/VPN:       ][[;white;]" . ($geoData['proxy'] ? 'DETECTED' : 'No') . "]
[[;cyan;]  Hosting/DC:      ][[;white;]" . ($geoData['hosting'] ? 'DETECTED' : 'No') . "]";
				} elseif ($isLocalIP) {
					$output .= "
[[;yellow;]  (Geolocation unavailable for local addresses)]";
				}

				$output .= "

[[;#6bcb77;]> BROWSER & SYSTEM]
[[;cyan;]  Browser:         ][[;white;]" . $browser . " " . $browserVersion . "]
[[;cyan;]  Operating System:][[;white;]" . $os . "]
[[;cyan;]  User Agent:      ][[;#888;]" . substr($ua, 0, 70) . (strlen($ua) > 70 ? '...' : '') . "]
[[;cyan;]  Language:        ][[;white;]" . $primaryLang . "]
[[;cyan;]  Do Not Track:    ][[;white;]" . ($dnt === '1' ? 'Enabled (ignored)' : 'Disabled') . "]

[[;#6bcb77;]> HTTP HEADERS]
[[;cyan;]  Accept-Language: ][[;white;]" . substr($acceptLang, 0, 50) . "]
[[;cyan;]  Accept-Encoding: ][[;white;]" . $acceptEncoding . "]
[[;cyan;]  Connection:      ][[;white;]" . $connection . "]
[[;cyan;]  Referer:         ][[;white;]" . (strlen($referer) > 50 ? substr($referer, 0, 50) . '...' : $referer) . "]";

				// Add client-side data if provided
				if (!empty($clientData)) {
					$output .= "

[[;#6bcb77;]> DISPLAY & HARDWARE]
[[;cyan;]  Screen:          ][[;white;]" . ($clientData['screen'] ?? 'Unknown') . "]
[[;cyan;]  Viewport:        ][[;white;]" . ($clientData['viewport'] ?? 'Unknown') . "]
[[;cyan;]  Color Depth:     ][[;white;]" . ($clientData['colorDepth'] ?? 'Unknown') . " bit]
[[;cyan;]  Pixel Ratio:     ][[;white;]" . ($clientData['pixelRatio'] ?? 'Unknown') . "x]
[[;cyan;]  CPU Cores:       ][[;white;]" . ($clientData['cpuCores'] ?? 'Unknown') . "]
[[;cyan;]  Device Memory:   ][[;white;]" . ($clientData['memory'] ?? 'Unknown') . "]
[[;cyan;]  Max Touch Points:][[;white;]" . ($clientData['touchPoints'] ?? '0') . "]
[[;cyan;]  Device Type:     ][[;white;]" . ($clientData['deviceType'] ?? 'Unknown') . "]

[[;#6bcb77;]> BROWSER CAPABILITIES]
[[;cyan;]  Cookies:         ][[;white;]" . ($clientData['cookies'] ?? 'Unknown') . "]
[[;cyan;]  LocalStorage:    ][[;white;]" . ($clientData['localStorage'] ?? 'Unknown') . "]
[[;cyan;]  SessionStorage:  ][[;white;]" . ($clientData['sessionStorage'] ?? 'Unknown') . "]
[[;cyan;]  IndexedDB:       ][[;white;]" . ($clientData['indexedDB'] ?? 'Unknown') . "]
[[;cyan;]  WebGL:           ][[;white;]" . ($clientData['webgl'] ?? 'Unknown') . "]
[[;cyan;]  WebGL Renderer:  ][[;white;]" . ($clientData['webglRenderer'] ?? 'Unknown') . "]

[[;#6bcb77;]> CONNECTION]
[[;cyan;]  Online:          ][[;white;]" . ($clientData['online'] ?? 'Unknown') . "]
[[;cyan;]  Connection Type: ][[;white;]" . ($clientData['connectionType'] ?? 'Unknown') . "]
[[;cyan;]  Effective Type:  ][[;white;]" . ($clientData['effectiveType'] ?? 'Unknown') . "]
[[;cyan;]  Downlink:        ][[;white;]" . ($clientData['downlink'] ?? 'Unknown') . "]
[[;cyan;]  RTT:             ][[;white;]" . ($clientData['rtt'] ?? 'Unknown') . "]";
					
					if (isset($clientData['battery'])) {
						$output .= "
[[;cyan;]  Battery Level:   ][[;white;]" . $clientData['battery'] . "]
[[;cyan;]  Charging:        ][[;white;]" . ($clientData['charging'] ?? 'Unknown') . "]";
					}
					
					$output .= "

[[;#6bcb77;]> FINGERPRINTS]
[[;cyan;]  Canvas Hash:     ][[;#888;]" . ($clientData['canvasHash'] ?? 'Calculating...') . "]
[[;cyan;]  Audio Hash:      ][[;#888;]" . ($clientData['audioHash'] ?? 'Calculating...') . "]
[[;cyan;]  Timezone:        ][[;white;]" . ($clientData['timezone'] ?? 'Unknown') . "]
[[;cyan;]  TZ Offset:       ][[;white;]" . ($clientData['tzOffset'] ?? 'Unknown') . " minutes]
[[;cyan;]  Languages:       ][[;white;]" . ($clientData['languages'] ?? 'Unknown') . "]
[[;cyan;]  Platform:        ][[;white;]" . ($clientData['platform'] ?? 'Unknown') . "]
[[;cyan;]  Plugins:         ][[;white;]" . ($clientData['plugins'] ?? 'None detected') . "]

";
				}
				
				echo $output;
				break;
				
			case 'ifconfig':
				// Network interface configuration (simulated)
				echo "eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500\n" .
					 "    inet 192.168.1.42  netmask 255.255.255.0  broadcast 192.168.1.255\n" .
					 "    inet6 fe80::a00:27ff:fe4e:66a1  prefixlen 64  scopeid 0x20<link>\n" .
					 "    ether 08:00:27:4e:66:a1  txqueuelen 1000  (Ethernet)\n" .
					 "    RX packets 1234  bytes 567890 (554.5 KiB)\n" .
					 "    RX errors 0  dropped 0  overruns 0  frame 0\n" .
					 "    TX packets 987  bytes 123456 (120.5 KiB)\n" .
					 "    TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0\n" .
					 "\n" .
					 "lo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536\n" .
					 "    inet 127.0.0.1  netmask 255.0.0.0\n" .
					 "    inet6 ::1  prefixlen 128  scopeid 0x10<host>\n" .
					 "    loop  txqueuelen 1000  (Local Loopback)\n" .
					 "    RX packets 24  bytes 2040 (1.9 KiB)\n" .
					 "    RX errors 0  dropped 0  overruns 0  frame 0\n" .
					 "    TX packets 24  bytes 2040 (1.9 KiB)\n" .
					 "    TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0\n" .
					 "\n" .
					 "wlan0: flags=4099<UP,BROADCAST,MULTICAST>  mtu 1500\n" .
					 "    inet 192.168.0.105  netmask 255.255.255.0  broadcast 192.168.0.255\n" .
					 "    inet6 fe80::12c3:7bff:fe91:5c85  prefixlen 64  scopeid 0x20<link>\n" .
					 "    ether 10:c3:7b:91:5c:85  txqueuelen 1000  (Ethernet)\n" .
					 "    RX packets 5678  bytes 8901234 (8.4 MiB)\n" .
					 "    RX errors 0  dropped 0  overruns 0  frame 0\n" .
					 "    TX packets 4321  bytes 6789012 (6.4 MiB)\n" .
					 "    TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0";
				break;
				
			case 'ping':
				// Ping simulation
				$target = isset($args[0]) ? $args[0] : '';
				
				if (empty($target)) {
					echo "[[;red;]ping: usage error: Destination address required]";
					break;
				}
				
				// Check if target is an IP address
				$isIP = filter_var($target, FILTER_VALIDATE_IP);
				
				if ($isIP) {
					$targetIP = $target;
				} else {
					// Generate a fake IP for hostnames/URLs
					$fakeIPs = [
						'93.184.216.34',  // example.com
						'142.250.191.14', // google.com
						'157.240.11.35',  // facebook.com
						'54.230.84.95',   // amazon.com
						'13.107.42.14'    // microsoft.com
					];
					$targetIP = $fakeIPs[array_rand($fakeIPs)];
				}
				
				// Simulate ping output
				$output = "PING " . $target . " (" . $targetIP . "): 56 data bytes\n";
				
				// Generate 4 ping responses
				for ($i = 1; $i <= 4; $i++) {
					$time = rand(10, 150) / 10; // Random time between 1.0 and 15.0 ms
					$output .= "64 bytes from " . $targetIP . ": icmp_seq=" . $i . " ttl=64 time=" . $time . " ms\n";
				}
				
				// Add summary
				$output .= "\n--- " . $target . " ping statistics ---\n";
				$output .= "4 packets transmitted, 4 received, 0% packet loss\n";
				$avgTime = rand(50, 100) / 10;
				$output .= "round-trip min/avg/max/stddev = " . ($avgTime - 2) . "/" . $avgTime . "/" . ($avgTime + 5) . "/2.1 ms";
				
				echo $output;
				break;
				
			case 'command_help':
				// Centralized help text for various commands
				$helpCommand = isset($args[0]) ? $args[0] : '';
				
				switch($helpCommand) {
					case 'rm':
						echo "Usage: rm [OPTION]... FILE...\nRemove (unlink) the FILE(s).\n\n  -f, --force           ignore nonexistent files, never prompt\n  -r, -R, --recursive   remove directories and their contents recursively\n  --help                display this help and exit";
						break;
					case 'mkdir':
						echo "Usage: mkdir [OPTION]... DIRECTORY...\nCreate the DIRECTORY(ies), if they do not already exist.\n\n  --help                display this help and exit";
						break;
					case 'touch':
						echo "Usage: touch [OPTION]... FILE...\nCreate empty FILE(s) or update timestamps.\n\n  --help                display this help and exit";
						break;
					default:
						echo "No help available for: " . $helpCommand;
				}
				break;
				
			case 'uptime':
				// System uptime with server stats
				$serverUptime = exec('uptime 2>/dev/null') ?: 'Server uptime information not available';
				$phpVersion = phpversion();
				$serverTime = date('c');
				
				echo "[[;green;]Server System Information:]\n" .
					 "[[;cyan;]Server Time:] " . $serverTime . "\n" .
					 "[[;cyan;]PHP Version:] " . $phpVersion . "\n" .
					 "[[;cyan;]Server Uptime:] " . $serverUptime . "\n" .
					 "\n[[;yellow;]Terminal Session:]\n" .
					 "This terminal interface is powered by server-side PHP processing\n" .
					 "with jQuery Terminal on the frontend.";
				break;
				
			case 'ps':
				// Simulated process list
				echo "  PID TTY          TIME CMD\n" .
					 " 1234 pts/0    00:00:00 terminal.php\n" .
					 " 1235 pts/0    00:00:01 jquery-terminal\n" .
					 " 1236 pts/0    00:00:00 ajax-handler\n" .
					 " 1237 pts/0    00:00:00 typeLines\n" .
					 " 1238 pts/0    00:00:00 bash";
				break;
				
			case 'env':
				// Environment variables (safe ones)
				echo "[[;cyan;]Server Environment:]\n" .
					 "PATH=/usr/local/bin:/usr/bin:/bin\n" .
					 "SERVER_SOFTWARE=" . $_SERVER['SERVER_SOFTWARE'] . "\n" .
					 "REQUEST_METHOD=" . $_SERVER['REQUEST_METHOD'] . "\n" .
					 "HTTP_HOST=" . $_SERVER['HTTP_HOST'] . "\n" .
					 "PHP_VERSION=" . phpversion() . "\n" .
					 "DOCUMENT_ROOT=" . $_SERVER['DOCUMENT_ROOT'] . "\n" .
					 "SERVER_NAME=" . $_SERVER['SERVER_NAME'];
				break;
				
			case 'fortune':
				// Random fortune/quote
				$fortunes = [
					"The best way to predict the future is to implement it. - Alan Kay",
					"Any sufficiently advanced technology is indistinguishable from magic. - Arthur C. Clarke",  
					"The only way to learn a new programming language is by writing programs in it. - Dennis Ritchie",
					"Talk is cheap. Show me the code. - Linus Torvalds",
					"The most damaging phrase in the language is: 'We've always done it this way.' - Grace Hopper",
					"Programs must be written for people to read, and only incidentally for machines to execute. - Harold Abelson",
					"The computer was born to solve problems that did not exist before. - Bill Gates",
					"First, solve the problem. Then, write the code. - John Johnson",
					"In theory, theory and practice are the same. In practice, they are not. - Albert Einstein",
					"The best error message is the one that never shows up. - Thomas Fuchs",
					"Simplicity is the ultimate sophistication. - Leonardo da Vinci",
					"Make it work, make it right, make it fast. - Kent Beck"
				];
				echo $fortunes[array_rand($fortunes)];
				break;
				
			default:
				echo "Command not found: " . $command;
		}
	} else {
		echo "No command specified";
	}
} else {
	echo "Only POST requests are allowed";
}
?>