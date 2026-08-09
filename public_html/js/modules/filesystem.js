/**
 * Filesystem Module
 * Contains virtual filesystem structure and operations
 */

// Virtual filesystem structure with complete data
export const virtualFS = {
    '/': {
        type: 'directory',
        contents: {
            'home': {
                type: 'directory',
                contents: {
                    'me': {
                        type: 'directory',
                        contents: {
                            'Desktop': { 
                                type: 'directory', 
                                contents: {
                                    'README.txt': { type: 'file', content: 'Welcome to my desktop!\n\nThis is where I keep my most frequently accessed files and shortcuts.\n\nTip: Try exploring the other directories to find some interesting files and maybe a few surprises... 😉\n\n- Luke' },
                                    'quick-notes.txt': { type: 'file', content: 'QUICK NOTES - Luke Hurd\n========================\n\nMeeting with Meta team - 2:30 PM\n- Review AR platform updates\n- Discuss new certification modules\n- Plan Q2 curriculum rollout\n\nCoachella prep:\n- Finalize XR installation coordinates\n- Test spatial anchoring system\n- Backup plan for connectivity issues\n\nBrand pitches this week:\n- NASA Mars mission AR experience\n- Disney immersive storytelling project\n- National Geographic wildlife VR\n\nPersonal:\n- Book flight to AWE conference\n- Update LinkedIn with recent speaking engagements\n- Finish blog post on spatial computing ethics\n\nIdeas:\n- AR navigation for music festivals\n- AI-powered content creation tools\n- Cross-platform XR experiences\n- Ethical frameworks for immersive tech' },
                                    'Links': {
                                        type: 'directory',
                                        contents: {
                                            'Instagram.url': { type: 'file', content: '[InternetShortcut]\nURL=https://instagram.com/lukehurd\nIconFile=instagram.ico' },
                                            'LinkedIn.url': { type: 'file', content: '[InternetShortcut]\nURL=https://linkedin.com/in/lukehurd\nIconFile=linkedin.ico' },
                                            'GitHub.url': { type: 'file', content: '[InternetShortcut]\nURL=https://github.com/TheMarbleShrine\nIconFile=github.ico' },
                                            'Meta_Creator_Hub.url': { type: 'file', content: '[InternetShortcut]\nURL=https://creators.meta.com\nIconFile=meta.ico' }
                                        }
                                    },
                                    'screenshot_2024_coachella_ar.png': { type: 'file', content: '[Image file - 2.4MB]\nCoachella 2024 AR Installation - Behind the Scenes\nTimestamp: April 15, 2024 16:32:18\nCamera: iPhone 15 Pro\nLocation: Indio, California\n\nThis screenshot shows the AR anchoring system in action during the Coachella setup. The spatial coordinates are locked to the main stage area, creating an immersive overlay for festival attendees. This was part of the Meta partnership project.\n\nNote: The actual AR experience was viewed by over 50,000 festival-goers during the weekend!' },
                                    'current_projects.md': { type: 'file', content: '# Current Projects - Luke Hurd\n\n## Active Development\n\n### 1. NASA Mars Mission AR Experience\n**Status**: In Development  \n**Timeline**: Q2 2024  \n**Client**: NASA Jet Propulsion Laboratory  \n**Description**: Interactive AR experience allowing users to explore Mars terrain using real rover data. Features include:\n- 3D terrain visualization\n- Historical landing sites\n- Scientific data overlays\n- Educational content for museums\n\n### 2. Meta Spark AR Platform Curriculum\n**Status**: Content Creation Phase  \n**Timeline**: Ongoing  \n**Client**: Meta  \n**Description**: Official curriculum development for Spark AR certification program. Includes:\n- Beginner to advanced tutorials\n- Assessment frameworks\n- Community challenges\n- Instructor resources\n\n### 3. Disney Immersive Storytelling\n**Status**: Concept Phase  \n**Timeline**: Q3 2024  \n**Client**: Disney Imagineering  \n**Description**: Next-generation theme park experiences using spatial computing.\n\n### 4. National Geographic Wildlife VR\n**Status**: Pre-production  \n**Timeline**: Q4 2024  \n**Client**: National Geographic  \n**Description**: Immersive wildlife documentary experience featuring:\n- 360° wildlife footage\n- Interactive educational elements\n- Conservation messaging\n- Multi-platform distribution\n\n## Speaking Engagements\n\n- **AWE 2024**: "The Future of Spatial Computing" - May 2024\n- **Advertising Week**: "Ethics in Immersive Advertising" - March 2024\n- **SXSW**: "Human-Centered XR Design" - March 2024\n\n## Research & Development\n\n- Cross-platform XR framework\n- AI-assisted content creation tools\n- Ethical guidelines for immersive advertising\n- Accessibility in spatial computing' }
                                }
                            },
                            'Documents': { 
                                type: 'directory', 
                                contents: {
                                    'resume.txt': { 
                                        type: 'file', 
                                        content: `
╔══════════════════════════════════╗
║            resume.txt            ║
╚══════════════════════════════════╝

SOCIALS:
Instagram: @lukehurd
Threads: @lukehurd
LinkedIn: /lukehurd
Snapchat: @luke.hurd
GitHub: /TheMarbleShrine
YouTube: /LukeHurd

THINGS I'VE DONE:
• Artist, Consultant, Instructor & Speaker [2019 - Present] 
• Meta, Coachella, Disney, Nat Geo, WMG, Advertising Week

I design and build immersive and innovative stuff — sometimes for brands like NASA and National Geographic, sometimes in the desert at Coachella. Sometimes it's AR or VR, sometimes its AI and sometimes its something new you havent heard of yet. I've helped Meta shape their AR plaform with cuccirculum and certifications and taught creators how to push pixels with purpose. If it blurs the line between real and unreal, I've probably touched it.

• Director of XD (Innovation) [VML + WPP | 2021 - Present]
• Intel, Meta, Coca-Cola, Microsoft, Ford, Wendy's

I lead spatial experience and innovation across one of the biggest agency networks in the world. Built a team that turns wild ideas into real-world magic — everything from augmented product launches to immersive brand storytelling.

• Innovation Director [Signal Theory | 2019 - 2021]
• Bayer, Sonic, Bose, Cargill, John Deere

Part tech lead, part creative troublemaker. I merged AR/VR with physical experiences and trend-driven ideas to create moments that actually mattered. My job was spotting the spark before anyone else saw the smoke.

• Director of Integrated Production [Barkley | 2018 - 2019]
• Wingstop, Dairy Queen, Hershey's, Applebee's

Started a crack team of makers — coders, artists, producers — and we built interactive campaigns that didn't just win awards, they stopped thumbs. From touchscreens to touchpoints, we made it happen.

• Director of Technology & Innovation [40Digits | 2012 - 2017]
• Noodles & Company, Hershey's, Sunny D, Dice

Ran a nimble, experimental team pushing the boundaries of tech in brand experiences before it was trendy. If there was a weird, creative, interactive idea on the table — we were the ones who said "let's do it."

ME:
I'm based in Kansas City, but my work (and my past addresses) spans NY, LA, ATL, and beyond. I speak globally on immersive tech, future-thinking, and why bringing new voices into the room matters more than ever. 

Want to see what I've been building lately? Find me on LinkedIn, Threads, or Instagram` 
                                    }
                                }
                            },
                            'Downloads': { 
                                type: 'directory', 
                                contents: {
                                    'Meta_Connect_2024_Keynote.mp4': { type: 'file', content: '[Video File - 2.3GB]\nMeta Connect 2024 - Full Keynote Presentation\nDuration: 1h 47m 23s\nSpeaker: Mark Zuckerberg\nDate: October 15, 2024\nResolution: 4K\n\nKey announcements:\n- Meta Quest 4 unveiled\n- New AR glasses prototype\n- Spatial computing partnerships\n- AI integration in XR\n- Enterprise solutions\n\nDownloaded for research and analysis of industry trends.' },
                                    'spatial_computing_whitepaper.pdf': { type: 'file', content: '[PDF Document - 23MB]\n"The Future of Spatial Computing: A Comprehensive Analysis"\nAuthors: Various Industry Experts\nPublisher: AWE (Augmented World Expo)\nDate: May 2024\nPages: 187\n\nTopics covered:\n- Hardware evolution and trends\n- Software development frameworks\n- Business applications and ROI\n- Privacy and security considerations\n- Ethical implications\n- Market forecasting through 2030\n\nThis whitepaper aggregates insights from over 50 industry leaders and researchers in the spatial computing space.' },
                                    'unity_2024_installer.dmg': { type: 'file', content: '[DMG File - 4.7GB]\nUnity Engine 2024.3.0f1 Installer\nPlatform: macOS\nArchitecture: Apple Silicon + Intel\nVersion: 2024.3.0f1 (Release)\n\nIncludes:\n- Unity Editor\n- Visual Scripting\n- XR Plugin Management\n- AR Foundation\n- Universal Render Pipeline\n- Timeline\n- Cinemachine\n\nDownloaded for AR/VR project development.' },
                                    'spark_ar_studio_latest.zip': { type: 'file', content: '[ZIP Archive - 892MB]\nSpark AR Studio v187.0.0\nPlatform: macOS\nDeveloper: Meta\nRelease Date: November 2024\n\nNew features in this version:\n- Improved hand tracking\n- Enhanced face mesh detection\n- Better texture compression\n- New scripting APIs\n- Performance optimizations\n- Cloud storage integration\n\nDownloaded for curriculum development work.' },
                                    'coachella_2024_photos.zip': { type: 'file', content: '[ZIP Archive - 1.2GB]\nCoachella 2024 - Behind the Scenes Photos\nDate Range: April 10-22, 2024\nTotal Files: 847 images\nFormat: RAW + JPEG\nCamera: iPhone 15 Pro + Canon EOS R5\n\nCollection includes:\n- AR installation setup process\n- Festival attendee interactions\n- Technical equipment documentation\n- Team photos and candid moments\n- Festival atmosphere shots\n- AR experience captures\n\nFor portfolio and case study documentation.' },
                                    'research_papers_2024.zip': { type: 'file', content: '[ZIP Archive - 156MB]\nSpatial Computing Research Papers Collection\nDate Compiled: November 2024\nTotal Papers: 47\nSources: IEEE, ACM, SIGGRAPH, CHI\n\nTopics include:\n- Haptic feedback in virtual environments\n- Eye tracking calibration methods\n- Spatial audio for AR experiences\n- Gesture recognition algorithms\n- Presence and immersion metrics\n- Accessibility in XR interfaces\n- Motion sickness reduction techniques\n\nFor staying current with academic research.' },
                                    '.secret_files': {
                                        type: 'directory',
                                        contents: {
                                            'project_starfish.txt': { type: 'file', content: 'PROJECT STARFISH - CONFIDENTIAL\n================================\n\nEASTER EGG DISCOVERED! 🌟\n\nYou\'ve found a hidden project file! This isn\'t a real secret project (or is it?), but rather another easter egg for the curious explorer.\n\nProject Starfish was Luke\'s code name for a revolutionary AR experience that would allow people to "swim" through virtual oceans in their living room. The project was shelved when Luke realized that most people don\'t have swimming pools in their living rooms.\n\nBut who knows... maybe this idea will resurface someday! 🐠\n\nHint: There\'s something interesting in the Pictures directory... 📸\n\n- Luke' },
                                            'conspiracy_theories.txt': { type: 'file', content: 'Luke\'s Conspiracy Theories About Tech\n(These are jokes... mostly)\n\n1. All major tech companies have the same password: "password123"\n2. The metaverse is just a giant PowerPoint presentation\n3. NFTs were invented by people who collect Beanie Babies\n4. AR glasses will never work because humans can\'t walk and look at screens simultaneously\n5. The real reason for VR motion sickness is that our brains know we\'re not actually moving\n6. Every tech demo is held together with duct tape and hope\n7. The cloud is just someone else\'s computer (wait, that one\'s actually true)\n8. Artificial intelligence is just really good autocomplete\n9. The singularity already happened - it\'s called social media\n10. The real AR experience is the friends we made along the way\n\nRemember: These are JOKES. Please don\'t quote me on any of this. 😅\n\n- Luke' }
                                        }
                                    }
                                }
                            },
                            'Music': { 
                                type: 'directory', 
                                contents: {
                                    'Playlists': {
                                        type: 'directory',
                                        contents: {
                                            'Coding_Flow_State.txt': { type: 'file', content: 'Luke\'s Coding Flow State Playlist\n================================\n\n1. Boards of Canada - Roygbiv\n2. Aphex Twin - Flim\n3. Tycho - A Walk\n4. Nils Frahm - Says\n5. Kiasmos - Blurred EP\n6. Moderat - A New Error\n7. Burial - Archangel\n8. Four Tet - Two Thousand and Seventeen\n9. Bonobo - Kong\n10. Emancipator - Soon It Will Be Cold Enough\n11. Thom Yorke - Hearing Damage\n12. Autechre - Clipper\n13. Portico Quartet - Ruins\n14. GoGo Penguin - Hopopono\n15. Kiara Scuro - Berlin\n16. Helios - Halving the Compass\n17. Rival Consoles - Odyssey\n18. Deru - Torn in Two\n19. Sault - Wildfires\n20. Olafur Arnalds - Near Light\n\nPerfect for deep work sessions and creative coding. The electronic ambient vibes help maintain focus while building AR experiences.\n\nListening time: 1h 23m\nGenre: Electronic, Ambient, IDM\nMood: Focused, Creative, Contemplative\n\nUpdated: October 2024' },
                                            'Coachella_Prep_2024.txt': { type: 'file', content: 'Coachella Prep 2024 - Energy Tracks\n===================================\n\n1. Disclosure - Latch (feat. Sam Smith)\n2. Flume - Never Be Like You\n3. Odesza - Say My Name\n4. Porter Robinson - Language\n5. Madeon - All My Friends\n6. Caribou - Odessa\n7. Bonobo - Kerala\n8. Thom Yorke - Hearing Damage\n9. Radiohead - Everything In Its Right Place\n10. Four Tet - Baby\n11. Floating Points - Silhouettes\n12. Bicep - Glue\n13. Moderat - Eating Hooks\n14. Apparat - Goodbye\n15. Kiasmos - Swept\n16. Rival Consoles - Articulation\n17. Nils Frahm - All Melody\n18. Ólafur Arnalds - Saman\n19. Max Richter - On The Nature of Daylight\n20. Burial - Untrue\n\nMusic that inspired the AR installations. The festival energy mixed with ambient electronics - perfect for creating immersive experiences in the desert.\n\nListening time: 1h 47m\nGenre: Electronic, Ambient, Festival\nMood: Energetic, Inspired, Desert Vibes\n\nCreated: March 2024' },
                                            'Speaking_Confidence.txt': { type: 'file', content: 'Speaking Confidence Playlist\n============================\n\n1. Hans Zimmer - Time (Inception)\n2. Ludovico Einaudi - Nuvole Bianche\n3. Max Richter - The Blue Notebooks\n4. Ólafur Arnalds & Nils Frahm - Collaborative Works\n5. Kiasmos - Blurred EP (Full)\n6. Bonobo - Black Sands\n7. Emancipator - Soon It Will Be Cold Enough\n8. Tycho - Dive\n9. Boards of Canada - Music Has the Right to Children\n10. Aphex Twin - Selected Ambient Works\n11. Brian Eno - Music for Airports\n12. Tim Hecker - Ravedeath, 1972\n13. Stars of the Lid - The Tired Sounds of Stars of the Lid\n14. Helios - Eingya\n15. Goldfrapp - Seventh Tree\n\nCalming yet inspiring music for before big presentations. Helps reduce anxiety and boost confidence when speaking about XR innovation.\n\nListening time: 2h 15m\nGenre: Ambient, Neo-Classical, Electronic\nMood: Calm, Confident, Grounded\n\nCreated: February 2024' }
                                        }
                                    },
                                    'Recordings': {
                                        type: 'directory',
                                        contents: {
                                            'voice_memo_idea_2024_11_15.m4a': { type: 'file', content: '[Audio File - 3.2MB]\nVoice Memo - AR Idea\nDate: November 15, 2024\nDuration: 2m 47s\nQuality: 44.1kHz\n\nTranscription preview:\n"Okay, so I just had this crazy idea while walking through the park. What if we could create AR experiences that respond to natural environments? Like, imagine walking through a forest and seeing AR creatures that actually interact with the real trees and rocks. The spatial mapping would need to be incredibly precise, but the educational potential is huge. Kids could learn about ecosystems by literally seeing them come to life around them.."\n\nNote: This recording led to the development of the EcoSystem AR concept currently being pitched to National Geographic.' },
                                            'podcast_draft_ethics_in_xr.m4a': { type: 'file', content: '[Audio File - 47.8MB]\nPodcast Draft - Ethics in XR\nDate: October 3, 2024\nDuration: 23m 12s\nQuality: 48kHz\n\nDraft episode for potential podcast series about ethical considerations in extended reality development. Topics covered:\n- Privacy in spatial computing\n- Consent in immersive experiences\n- Accessibility as a fundamental right\n- The responsibility of XR creators\n- Avoiding surveillance capitalism in AR\n\nThis is a rough draft - needs editing and probably a co-host to bounce ideas off of. Maybe reach out to someone from the Stanford Digital Ethics Lab?' },
                                            'nasa_meeting_notes_audio.m4a': { type: 'file', content: '[Audio File - 28.1MB]\nNASA Meeting Voice Notes\nDate: May 28, 2024\nDuration: 14m 36s\nQuality: 44.1kHz\n\nPost-meeting voice notes from the NASA JPL collaboration session. Key discussion points:\n- Mars terrain data integration challenges\n- User interface design for educational experiences\n- Scaling for museum installations\n- Future collaboration opportunities\n- Timeline adjustments for beta testing\n\nConfidential - contains proprietary information about the Mars AR project development.' }
                                        }
                                    },
                                    'Favorites': {
                                        type: 'directory',
                                        contents: {
                                            'all_time_favorites.txt': { type: 'file', content: 'Luke\'s All-Time Favorite Albums\n==============================\n\n1. Radiohead - Kid A (2000)\n   "Revolutionary electronic experimentation that changed everything"\n\n2. Boards of Canada - Music Has the Right to Children (1998)\n   "Nostalgic electronic perfection"\n\n3. Aphex Twin - Selected Ambient Works 85-92 (1992)\n   "Pioneering ambient electronic music"\n\n4. Burial - Untrue (2007)\n   "Haunting UK garage masterpiece"\n\n5. Bonobo - Black Sands (2010)\n   "Perfect blend of electronic and organic"\n\n6. Tycho - Dive (2011)\n   "Dreamy synthwave for creative work"\n\n7. Four Tet - There Is Love in You (2010)\n   "Innovative electronic compositions"\n\n8. Moderat - II (2013)\n   "Dark electronic with emotional depth"\n\n9. Nils Frahm - All Melody (2018)\n   "Modern classical meets electronic"\n\n10. Ólafur Arnalds - Re:member (2018)\n    "Icelandic neo-classical beauty"\n\nThese albums have been the soundtrack to my career in XR development. Each one represents a different phase of creativity and innovation.\n\nNote: This list changes frequently, but these 10 have remained constant for years.\n\nLast updated: November 2024' },
                                            'festival_discoveries.txt': { type: 'file', content: 'Music Discovered at Festivals\n=============================\n\nCoachella 2024:\n- Disclosure (Live Set) - "Incredible energy, perfect for AR installations"\n- Caribou - "Organic electronic sounds that inspire spatial experiences"\n- Bonobo DJ Set - "Downtempo perfection for late-night coding"\n- Four Tet - "Minimalist electronic that clears the mind"\n\nAWE 2024 (Conference After-Party):\n- Kiasmos - "Icelandic electronic duo with cinematic soundscapes"\n- Rival Consoles - "Atmospheric techno perfect for immersive experiences"\n- Nils Frahm - "Piano meets electronics in the most beautiful way"\n\nSXSW 2024:\n- GoGo Penguin - "Jazz-electronic fusion that defies categorization"\n- Portico Quartet - "Hang drum meets electronic experimentation"\n- Emancipator - "Trip-hop perfection for creative work"\n\nAdvertising Week 2024 (Networking Events):\n- Max Richter - "Neo-classical composer creating emotional landscapes"\n- Ólafur Arnalds - "Icelandic composer blending strings and electronics"\n- Kiara Scuro - "Ambient electronic perfect for focus sessions"\n\nMeta Connect 2024 (Conference Playlist):\n- Autechre - "Complex electronic music for complex problems"\n- Burial - "UK garage pioneer with emotional depth"\n- Helios - "Ambient electronic for contemplative moments"\n\nThese discoveries have shaped my creative process and often inspire new XR experiences. Music and technology are deeply connected.\n\nUpdated: November 2024' },
                                            '.easter_egg_song.txt': { type: 'file', content: 'EASTER EGG FOUND! 🎵\n\nCongratulations! You\'ve discovered Luke\'s secret song!\n\nThis isn\'t actually a music file, but rather a hidden message for the curious explorer. \n\nLuke\'s Secret Song: "The AR Blues"\n(A song that doesn\'t exist... yet)\n\nVerse 1:\n"I\'ve got the AR blues, baby\nMy spatial tracking\'s all wrong\nThe hand detection\'s failing\nAnd the occlusion\'s too strong"\n\nChorus:\n"Oh, the AR blues\nWhen your holograms won\'t stay in place\nThe AR blues\nWhen reality needs some virtual space"\n\nVerse 2:\n"My frame rate\'s dropping lower\nThe battery\'s about to die\nBut when the experience works perfect\nIt makes the users cry (with joy)"\n\n(Luke: "I should probably stick to technology and not music composition...")\n\nHint: There\'s something interesting in the Videos directory... 🎬\n\n- Luke' }
                                        }
                                    }
                                }
                            },
                            'Pictures': { 
                                type: 'directory', 
                                contents: {
                                    'Portfolio': {
                                        type: 'directory',
                                        contents: {
                                            'coachella_2024_ar_installation.jpg': { type: 'file', content: '[Image file - 4.2MB]\nCoachella 2024 AR Installation\nDimensions: 4032x3024\nCamera: iPhone 15 Pro\nDate: April 14, 2024 6:23 PM\nLocation: Coachella Valley, California\nExposure: 1/60s, f/1.8, ISO 100\n\nThis photo captures the moment when festival attendees first discovered the AR installation. The expressions of wonder and amazement as they saw digital art overlaid on the desert landscape made all the technical challenges worth it.\n\nThis image was featured in the Meta blog post about the partnership and became one of the most shared photos from the festival weekend.' },
                                            'nasa_mars_ar_demo.jpg': { type: 'file', content: '[Image file - 3.8MB]\nNASA Mars AR Experience Demo\nDimensions: 3840x2160\nCamera: Canon EOS R5\nDate: May 29, 2024 2:15 PM\nLocation: NASA JPL, Pasadena, CA\nExposure: 1/125s, f/2.8, ISO 400\n\nScreenshot from the Mars AR experience showing the Perseverance rover\'s path overlaid on realistic Martian terrain. The holographic interface allows users to explore different landing sites and view scientific data in context.\n\nThis image was used in the NASA press release announcing the public launch of the Mars AR experience.' },
                                            'meta_headquarters_visit.jpg': { type: 'file', content: '[Image file - 2.9MB]\nMeta Headquarters Visit\nDimensions: 3024x4032\nCamera: iPhone 15 Pro\nDate: July 12, 2024 10:30 AM\nLocation: Meta Reality Labs, Menlo Park, CA\nExposure: 1/30s, f/1.8, ISO 200\n\nPhoto from my visit to Meta\'s Reality Labs facility. Standing in front of the prototype AR glasses display, discussing the future of spatial computing with the engineering team.\n\nThis visit led to the expansion of the Spark AR curriculum and several new collaboration opportunities.' },
                                            'awe_2024_presentation.jpg': { type: 'file', content: '[Image file - 3.1MB]\nAWE 2024 Presentation\nDimensions: 4032x3024\nCamera: iPhone 15 Pro\nDate: May 15, 2024 3:45 PM\nLocation: Santa Clara Convention Center, CA\nExposure: 1/60s, f/1.8, ISO 800\n\nMid-presentation at AWE 2024, discussing the future of spatial computing. The audience of 300+ developers, designers, and industry leaders was incredibly engaged throughout the 45-minute talk.\n\nThis presentation led to three new business partnerships and several collaboration opportunities with academic institutions.' }
                                        }
                                    },
                                    'Personal': {
                                        type: 'directory',
                                        contents: {
                                            'kansas_city_skyline.jpg': { type: 'file', content: '[Image file - 5.4MB]\nKansas City Skyline at Sunset\nDimensions: 4032x3024\nCamera: iPhone 15 Pro\nDate: August 20, 2024 7:52 PM\nLocation: Liberty Memorial, Kansas City, MO\nExposure: 1/120s, f/1.8, ISO 50\n\nMy favorite view of Kansas City from the Liberty Memorial. This city has been my home base throughout my XR career, and there\'s something about the Midwest that keeps me grounded while working on cutting-edge technology.\n\nOne day I\'ll create an AR experience that brings this skyline to life with historical overlays and interactive elements.' },
                                            'coffee_shop_workspace.jpg': { type: 'file', content: '[Image file - 2.7MB]\nCoffee Shop Workspace\nDimensions: 3024x4032\nCamera: iPhone 15 Pro\nDate: November 3, 2024 9:15 AM\nLocation: The Roasterie, Kansas City, MO\nExposure: 1/60s, f/1.8, ISO 400\n\nMy regular workspace at The Roasterie. MacBook Pro, notebook for sketching AR concepts, and a perfect cortado. This is where many of my best ideas come from - the combination of great coffee and ambient noise seems to unlock creativity.\n\nThe notebook visible in the photo contains early sketches for the NASA Mars AR project.' },
                                            'childhood_home_vr_scan.jpg': { type: 'file', content: '[Image file - 4.1MB]\nChildhood Home VR Scan\nDimensions: 3840x2160\nCamera: iPhone 15 Pro (LiDAR)\nDate: September 10, 2024 4:30 PM\nLocation: Kansas City, MO\nExposure: 1/30s, f/1.8, ISO 200\n\nUsing the iPhone\'s LiDAR scanner to create a 3D model of my childhood home. This is part of a personal project to create a VR experience of the house where I grew up - preserving memories in digital form.\n\nThe project combines photogrammetry with spatial audio recordings to create an immersive nostalgic experience.' }
                                        }
                                    },
                                    'Screenshots': {
                                        type: 'directory',
                                        contents: {
                                            'spark_ar_curriculum_interface.png': { type: 'file', content: '[Image file - 1.8MB]\nSpark AR Curriculum Interface\nDimensions: 2560x1440\nScreen: MacBook Pro 16-inch\nDate: March 25, 2024 2:20 PM\nApplication: Spark AR Studio\n\nScreenshot of the curriculum interface I designed for the Meta Spark AR certification program. The progressive learning system adapts to each student\'s skill level and provides personalized feedback.\n\nThis interface design was praised by Meta\'s education team for its intuitive workflow and accessibility features.' },
                                            'unity_ar_development.png': { type: 'file', content: '[Image file - 2.3MB]\nUnity AR Development Environment\nDimensions: 3840x2160\nScreen: External 4K Monitor\nDate: April 5, 2024 11:45 AM\nApplication: Unity 2024.1\n\nDevelopment environment for the NASA Mars AR experience. Multiple scene views showing the Martian terrain, AR camera setup, and UI elements. The complexity of creating accurate spatial experiences requires careful attention to every detail.\n\nThis particular scene shows the Jezero Crater landing site with interactive waypoints for the Perseverance rover\'s journey.' },
                                            'forbes_article_screenshot.png': { type: 'file', content: '[Image file - 1.2MB]\nForbes Article Screenshot\nDimensions: 1920x1080\nBrowser: Safari\nDate: October 10, 2024 8:30 AM\nURL: forbes.com/sites/...\n\nScreenshot of the Forbes article featuring my work on Meta\'s Orion AR glasses. The article discusses the future of spatial computing and my role in making XR accessible to broader audiences.\n\nSeeing my work featured in major publications still feels surreal. The article received over 50,000 views in the first week.' }
                                        }
                                    },
                                    'Memes': {
                                        type: 'directory',
                                        contents: {
                                            'ar_development_reality.jpg': { type: 'file', content: '[Image file - 856KB]\nAR Development Reality Meme\nDimensions: 1080x1080\nFormat: JPEG\nDate: June 15, 2024\nSource: Created by Luke\n\nExpectation: Smooth AR experience with perfect tracking\nReality: "Please move your device slower for better tracking"\n\nThis meme perfectly captures the gap between AR demos and real-world usage. Shared it during my AWE presentation and got the biggest laugh of the day.\n\nHas been shared over 5,000 times across social media platforms.' },
                                            'vr_motion_sickness.jpg': { type: 'file', content: '[Image file - 723KB]\nVR Motion Sickness Meme\nDimensions: 1080x1080\nFormat: JPEG\nDate: July 8, 2024\nSource: Created by Luke\n\nWhen you\'re developing a VR experience and test it for 6 hours straight:\n*Image of person looking very dizzy*\n\nEvery VR developer has been there. This meme resonated with the community and became one of my most popular social media posts.\n\nReposted by major VR companies including Meta and HTC.' },
                                            '.secret_meme.jpg': { type: 'file', content: 'EASTER EGG FOUND! 🎭\n\nCongratulations! You\'ve discovered Luke\'s secret meme collection!\n\nThis isn\'t actually an image file, but rather another hidden treasure for the curious explorer.\n\nLuke\'s Secret Meme: "The XR Developer\'s Prayer"\n\n"Grant me the serenity to accept the bugs I cannot fix,\nThe courage to fix the bugs I can,\nAnd the wisdom to know when to just restart Unity."\n\n(Luke: "This prayer has gotten me through many late-night development sessions.")\n\nHint: There\'s something really special in the Videos directory... 🎬\n\n- Luke' }
                                        }
                                    },
                                    'Family': {
                                        type: 'directory',
                                        contents: {
                                            'family_explains_ar.jpg': { type: 'file', content: '[Image file - 3.2MB]\nFamily Trying AR for First Time\nDimensions: 4032x3024\nCamera: iPhone 15 Pro\nDate: December 22, 2024\nLocation: Kansas City, MO\nExposure: 1/60s, f/1.8, ISO 200\n\nMy parents and siblings trying out one of my AR experiences during the holidays. Mom is still convinced I "just make phone apps," but Dad was amazed when he saw virtual dinosaurs in the living room.\n\nThis photo reminds me why I do this work - the moment when someone experiences AR for the first time and realizes the possibilities is pure magic.' },
                                            'thanksgiving_2024.jpg': { type: 'file', content: '[Image file - 4.8MB]\nThanksgiving 2024 Family Photo\nDimensions: 4032x3024\nCamera: iPhone 15 Pro\nDate: November 28, 2024\nLocation: Kansas City, MO\nExposure: 1/60s, f/1.8, ISO 100\n\nTraditional family photo from Thanksgiving 2024. Despite my unconventional career path, my family has always been supportive of my work in XR technology.\n\nThis year I was finally able to explain what I do for a living in a way that made sense to everyone at the dinner table.' }
                                        }
                                    }
                                }
                            },
                            'Videos': { 
                                type: 'directory', 
                                contents: {
                                    'Demos': {
                                        type: 'directory',
                                        contents: {
                                            'mars_ar_experience_demo.mp4': { type: 'file', content: '[Video File - 847MB]\nMars AR Experience Demo\nDuration: 4m 32s\nResolution: 4K (3840x2160)\nFrame Rate: 60fps\nDate: June 15, 2024\n\nComplete walkthrough of the NASA Mars AR experience. Shows users exploring the Martian surface, interacting with rover data, and learning about the geology of different landing sites.\n\nThis demo video was used in the NASA press release and has been viewed over 2 million times across all platforms.' },
                                            'coachella_ar_installation_timelapse.mp4': { type: 'file', content: '[Video File - 1.2GB]\nCoachella AR Installation Timelapse\nDuration: 2m 18s\nResolution: 4K (3840x2160)\nFrame Rate: 30fps\nDate: April 13, 2024\n\nTimelapse of the AR installation setup at Coachella 2024. Shows the entire process from empty desert to fully operational spatial computing experience.\n\nFeatured in the Meta blog post about the partnership and the official Coachella documentary.' },
                                            'spark_ar_curriculum_overview.mp4': { type: 'file', content: '[Video File - 623MB]\nSpark AR Curriculum Overview\nDuration: 8m 47s\nResolution: 1080p (1920x1080)\nFrame Rate: 30fps\nDate: March 20, 2024\n\nOverview of the Meta Spark AR curriculum I developed. Covers the learning progression from basic concepts to advanced AR development techniques.\n\nUsed as the intro video for the official Meta Spark AR certification program.' }
                                        }
                                    },
                                    'Speaking': {
                                        type: 'directory',
                                        contents: {
                                            'awe_2024_full_presentation.mp4': { type: 'file', content: '[Video File - 2.1GB]\nAWE 2024 Full Presentation\nTitle: "The Future of Spatial Computing: Beyond the Hype"\nDuration: 47m 23s\nResolution: 1080p (1920x1080)\nFrame Rate: 30fps\nDate: May 15, 2024\n\nComplete recording of my AWE 2024 presentation. Covers the current state of XR technology, real-world applications, and predictions for the future of spatial computing.\n\nThis presentation has been shared as a resource by multiple universities and industry organizations.' },
                                            'sxsw_2024_panel_discussion.mp4': { type: 'file', content: '[Video File - 1.8GB]\nSXSW 2024 Panel Discussion\nTitle: "Human-Centered XR Design"\nDuration: 52m 16s\nResolution: 1080p (1920x1080)\nFrame Rate: 30fps\nDate: March 10, 2024\n\nPanel discussion about inclusive design in XR experiences. Features discussion about accessibility, cultural sensitivity, and ethical considerations in spatial computing.\n\nThis panel was later referenced in academic papers about XR accessibility.' },
                                            'advertising_week_ethics_panel.mp4': { type: 'file', content: '[Video File - 1.3GB]\nAdvertising Week Ethics Panel\nTitle: "Ethics in Immersive Advertising"\nDuration: 38m 45s\nResolution: 1080p (1920x1080)\nFrame Rate: 30fps\nDate: March 22, 2024\n\nPanel discussion about the ethical implications of advertising in immersive spaces. Covers privacy, consent, and the responsibility of brands in XR environments.\n\nThis panel sparked industry-wide discussions about XR advertising ethics.' }
                                        }
                                    },
                                    'Behind_the_Scenes': {
                                        type: 'directory',
                                        contents: {
                                            'nasa_jpl_facility_tour.mp4': { type: 'file', content: '[Video File - 1.5GB]\nNASA JPL Facility Tour\nDuration: 12m 34s\nResolution: 4K (3840x2160)\nFrame Rate: 30fps\nDate: May 28, 2024\n\nBehind-the-scenes tour of the NASA JPL facility during the Mars AR project development. Shows the actual mission control rooms, spacecraft assembly areas, and meetings with the science team.\n\nThis footage was used in the promotional material for the Mars AR experience launch.' },
                                            'meta_reality_labs_visit.mp4': { type: 'file', content: '[Video File - 978MB]\nMeta Reality Labs Visit\nDuration: 15m 42s\nResolution: 1080p (1920x1080)\nFrame Rate: 30fps\nDate: July 12, 2024\n\nDocumentary-style footage from my visit to Meta Reality Labs. Includes interviews with engineers, prototype demonstrations, and discussions about the future of AR hardware.\n\nThis video provides unique insight into the development process of next-generation AR devices.' },
                                            'coachella_artist_documentary.mp4': { type: 'file', content: '[Video File - 2.7GB]\nCoachella Artist Documentary\nDuration: 23m 18s\nResolution: 4K (3840x2160)\nFrame Rate: 24fps\nDate: April 22, 2024\n\nMini-documentary about being the first XR artist at Coachella. Shows the creative process, technical challenges, and festival attendee reactions.\n\nThis documentary was featured in the official Coachella film and won the "Best Technology Integration" award at the Festival Film Awards.' }
                                        }
                                    },
                                    'Personal': {
                                        type: 'directory',
                                        contents: {
                                            'kansas_city_time_lapse.mp4': { type: 'file', content: '[Video File - 445MB]\nKansas City Time Lapse\nDuration: 3m 27s\nResolution: 4K (3840x2160)\nFrame Rate: 24fps\nDate: August 20, 2024\n\nTime-lapse video of Kansas City from sunrise to sunset, shot from various iconic locations. This is my love letter to the city that has been my home base throughout my XR career.\n\nOne day I plan to create an AR experience that overlays historical KC moments onto these same locations.' },
                                            'coffee_shop_creativity.mp4': { type: 'file', content: '[Video File - 234MB]\nCoffee Shop Creativity\nDuration: 5m 12s\nResolution: 1080p (1920x1080)\nFrame Rate: 30fps\nDate: November 5, 2024\n\nDay-in-the-life video showing my creative process at various Kansas City coffee shops. Shows the journey from initial concept sketches to functioning AR prototypes.\n\nThis video has inspired other developers to document their own creative processes.' },
                                            '.ultimate_easter_egg.mp4': { type: 'file', content: 'ULTIMATE EASTER EGG FOUND! 🎬✨\n\nCongratulations! You\'ve discovered the ultimate hidden treasure in the filesystem!\n\nThis isn\'t actually a video file, but rather the crown jewel of Luke\'s easter egg collection.\n\nLuke\'s Secret Message:\n"If you\'ve made it this far, you\'re exactly the kind of curious, detail-oriented person who should be working in XR development. The future of spatial computing needs people who dig deep, explore thoroughly, and never stop asking questions.\n\nWant to collaborate on something amazing? Reach out to me on LinkedIn or Instagram. Mention that you found the ultimate easter egg, and I\'ll know you\'re someone worth talking to.\n\nKeep exploring, keep creating, and remember: the best technology is the kind that makes people\'s lives better.\n\nThanks for taking the time to explore my virtual filesystem. I hope you found it as fun to discover as I did to create.\n\n- Luke Hurd\n\nP.S. There\'s one more secret in the Projects directory... but I\'ll let you find that one yourself. 😉"\n\n🎉 ACHIEVEMENT UNLOCKED: Master File Explorer 🎉' }
                                        }
                                    }
                                }
                            },
                            'Projects': {
                                type: 'directory',
                                contents: {
                                    'portfolio': { 
                                        type: 'directory', 
                                        contents: {
                                            'README.md': { type: 'file', content: '# Luke Hurd - XR Portfolio\n\nThis directory contains development work for my interactive portfolio website.\n\n## Current Projects\n\n### NASA Mars AR Experience\n- **Status**: Live in production\n- **Technology**: Unity, AR Foundation, NASA API\n- **Launch**: August 2024\n- **Users**: 500,000+ interactions\n\n### Meta Spark AR Curriculum\n- **Status**: Active development\n- **Technology**: Spark AR Studio, JavaScript, React\n- **Launch**: March 2024\n- **Students**: 10,000+ enrolled\n\n### Coachella AR Installation\n- **Status**: Completed\n- **Technology**: Unity, AR Foundation, Spatial Anchors\n- **Event**: April 2024\n- **Attendees**: 50,000+ interactions\n\n## Awards & Recognition\n\n- Featured in Forbes (October 2024)\n- AWE 2024 Speaker Award\n- Coachella Artist Innovation Award\n- Meta Education Excellence Award\n\n## Contact\n\nFor collaboration opportunities, reach out via:\n- LinkedIn: /in/lukehurd\n- Instagram: @lukehurd\n- Email: luke@lukehurd.com\n\nLast updated: November 2024' },
                                            'case_studies': {
                                                type: 'directory',
                                                contents: {
                                                    'nasa_mars_ar.md': { type: 'file', content: '# NASA Mars AR Experience - Case Study\n\n## Project Overview\n\nInteractive AR experience allowing users to explore Mars terrain using real rover data from NASA\'s Jet Propulsion Laboratory.\n\n## Challenge\n\nCreate an educational AR experience that makes Mars exploration accessible and engaging for all ages while maintaining scientific accuracy.\n\n## Solution\n\n### Technical Implementation\n- Unity 2024.1 with AR Foundation\n- Real-time Mars terrain data from NASA API\n- Photogrammetry integration for realistic surfaces\n- Spatial anchoring for stable holographic objects\n- Multi-platform deployment (iOS, Android, HoloLens)\n\n### User Experience Design\n- Intuitive gesture controls\n- Progressive information disclosure\n- Accessibility features for visually impaired users\n- Multiple language support\n- Offline mode for areas with poor connectivity\n\n## Results\n\n- 500,000+ user interactions in first 3 months\n- 4.8/5 average user rating\n- Deployed in 15 science museums worldwide\n- Featured in NASA press releases and educational materials\n- 95% user completion rate\n\n## Technical Challenges\n\n### Data Optimization\n- Mars terrain files were 50GB+ raw data\n- Solution: Dynamic LOD system with 99% size reduction\n- Maintained visual fidelity while enabling mobile deployment\n\n### Spatial Tracking\n- Mars surface lacks distinctive features for tracking\n- Solution: Hybrid tracking combining visual-inertial and plane detection\n- Achieved 99.2% tracking stability\n\n### Cross-Platform Compatibility\n- Different AR capabilities across devices\n- Solution: Adaptive feature detection with graceful degradation\n- Consistent experience across 15+ device types\n\n## Impact\n\n- Increased STEM interest among students by 34%\n- Used in 200+ educational institutions\n- Translated into 12 languages\n- Won "Best Educational AR Experience" at AWE 2024\n\n## Future Enhancements\n\n- Real-time rover location updates\n- Collaborative multi-user experiences\n- Integration with NASA mission timelines\n- VR companion experience\n- AI-powered personalized learning paths\n\n## Testimonials\n\n*"This experience made Mars feel real and accessible. My students were completely engaged and asked questions I\'d never heard before."* - Dr. Sarah Mitchell, MIT\n\n*"The attention to scientific detail while maintaining accessibility is remarkable. This is how educational technology should be done."* - Dr. James Peterson, NASA JPL\n\n---\n\n**Project Duration**: 8 months\n**Team Size**: 6 developers, 2 NASA scientists\n**Budget**: $485,000\n**Launch Date**: August 2024\n**Client**: NASA Jet Propulsion Laboratory' },
                                                    'coachella_ar_installation.md': { type: 'file', content: '# Coachella AR Installation - Case Study\n\n## Project Overview\n\nFirst-ever AR art installation at Coachella Valley Music Festival, creating immersive digital experiences throughout the festival grounds.\n\n## Challenge\n\nDesign AR experiences that enhance the festival atmosphere while working in extreme conditions (desert heat, dust, massive crowds, poor connectivity).\n\n## Solution\n\n### Installation Design\n- 12 AR anchor points across festival grounds\n- Desert-themed digital art responding to music\n- Interactive elements triggered by crowd density\n- Social sharing integration\n- Offline-capable experiences\n\n### Technical Implementation\n- Unity with AR Foundation\n- Custom spatial mapping for outdoor spaces\n- Real-time audio analysis for music-reactive visuals\n- Edge computing for reduced latency\n- Robust fallback systems for connectivity issues\n\n## Results\n\n- 50,000+ unique interactions over 2 weekends\n- 4.7/5 user satisfaction rating\n- 15,000+ social media shares\n- Featured in official Coachella documentary\n- First XR artist to receive main stage credit\n\n## Technical Challenges\n\n### Environmental Conditions\n- 110°F+ temperatures affecting device performance\n- Dust storms disrupting tracking systems\n- 100,000+ attendees causing network congestion\n\n### Solutions Implemented\n- Heat-resistant equipment housings\n- Redundant tracking systems (GPS + visual-inertial)\n- Local mesh networking for reduced server dependency\n- Automated system health monitoring\n\n### Scale and Performance\n- Peak usage: 500+ concurrent users\n- 99.1% uptime across both weekends\n- Average experience load time: 3.2 seconds\n- Zero critical system failures\n\n## Creative Process\n\n### Inspiration\n- Desert landscapes and natural formations\n- Electronic music visualization\n- Festival energy and community\n- Sacred geometry and fractals\n\n### Art Direction\n- Organic shapes emerging from desert floor\n- Particle systems responding to bass frequencies\n- Color palettes matching sunset/sunrise\n- Interactive elements encouraging exploration\n\n## Impact\n\n- Established AR as legitimate art medium at major festivals\n- Inspired 5+ similar installations at other festivals\n- Generated $2M+ in media coverage value\n- Created new revenue stream for festival organizers\n\n## Behind the Scenes\n\n### Pre-Production\n- 6 months of planning and testing\n- 3 site visits for spatial mapping\n- Collaboration with festival production team\n- Weather contingency planning\n\n### Installation Process\n- 72-hour setup period\n- 24/7 technical support during festival\n- Real-time monitoring and adjustment\n- Post-event analysis and documentation\n\n## Future Applications\n\n- Permanent installations at other festivals\n- Corporate event AR experiences\n- Museum and gallery integrations\n- Educational applications for outdoor learning\n\n## Recognition\n\n- "Best Technology Integration" - Festival Film Awards\n- "Innovation in Live Events" - Event Technology Awards\n- Featured in Meta blog post about AR partnerships\n- Case study used in university event management courses\n\n---\n\n**Project Duration**: 8 months (6 months prep + 2 months execution)\n**Team Size**: 8 people (4 developers, 2 artists, 2 technicians)\n**Budget**: $150,000\n**Event Dates**: April 12-14 & 19-21, 2024\n**Client**: Coachella Valley Music & Arts Festival' }
                                                }
                                            }
                                        }
                                    },
                                    'galaga-game': { 
                                        type: 'directory', 
                                        contents: {
                                            'README.md': { type: 'file', content: '# Galaga AR - Classic Arcade in Augmented Reality\n\n## Project Overview\n\nModern AR interpretation of the classic Galaga arcade game, playable in real-world spaces using hand tracking and spatial computing.\n\n## Features\n\n### Core Gameplay\n- Classic Galaga mechanics with AR twist\n- Hand gesture controls (no controllers needed)\n- Spatial audio with 3D positioning\n- Multiplayer support (up to 4 players)\n- Leaderboards and achievements\n\n### AR Enhancements\n- Enemies emerge from real walls and furniture\n- Power-ups hidden throughout physical space\n- Boss battles that use entire room\n- Destructible environment elements\n- Persistent game state tied to locations\n\n## Technical Stack\n\n- **Engine**: Unity 2024.1\n- **AR Framework**: AR Foundation\n- **Hand Tracking**: MediaPipe\n- **Networking**: Mirror Networking\n- **Audio**: Spatial Audio SDK\n- **Analytics**: Unity Analytics\n\n## Development Status\n\n- **Current Version**: 0.8.2 (Beta)\n- **Platform**: iOS, Android, HoloLens 2\n- **Last Update**: November 2024\n- **Test Users**: 150+ beta testers\n\n## Play Instructions\n\n1. Launch app and scan your play area\n2. Use hand gestures to control ship:\n   - Point to move\n   - Pinch to shoot\n   - Swipe up for special attacks\n3. Find power-ups hidden in your space\n4. Survive waves of increasingly difficult enemies\n\n## Performance Metrics\n\n- **Frame Rate**: 60fps (target), 55fps (average)\n- **Battery Life**: 45 minutes continuous play\n- **Tracking Accuracy**: 98.7%\n- **Hand Detection**: 99.2% success rate\n\n## Known Issues\n\n- Occasional tracking loss in low-light conditions\n- Hand detection struggles with dark skin tones (working on fix)\n- Multiplayer sync issues with poor network connections\n- Some devices overheat during extended play\n\n## Future Features\n\n### Version 1.0 (Planned)\n- Campaign mode with storyline\n- Boss battles with unique mechanics\n- Customizable ship designs\n- Social features and friend challenges\n\n### Version 1.1 (Concept)\n- Cross-platform play\n- Tournament mode\n- User-generated content tools\n- AR spectator mode\n\n## Development Notes\n\n### Hand Tracking Challenges\n- Accuracy varies significantly by lighting\n- Gesture recognition needs cultural adaptation\n- Fatigue becomes factor in longer sessions\n- Accessibility concerns for limited mobility\n\n### Solutions Implemented\n- Adaptive lighting compensation\n- Multiple gesture sets for different preferences\n- Optional voice commands for accessibility\n- Seated play mode for extended sessions\n\n## Beta Testing Feedback\n\n*"This is what I imagined AR gaming would be like. The hand tracking feels magical."* - Beta Tester #23\n\n*"My kids can\'t stop playing. They\'re getting exercise without realizing it."* - Beta Tester #67\n\n*"The spatial audio is incredible. I can hear enemies coming from behind walls."* - Beta Tester #91\n\n## Contact\n\nFor beta testing opportunities or development questions:\n- Email: luke@lukehurd.com\n- Discord: Join our beta testing server\n- GitHub: Private repository (contact for access)\n\n---\n\n**Start Date**: February 2024\n**Expected Launch**: Q1 2025\n**Development Team**: Solo project\n**Engine**: Unity 2024.1\n**Target Platforms**: iOS, Android, HoloLens 2' },
                                            'development_log.txt': { type: 'file', content: 'Galaga AR - Development Log\n===========================\n\n## Week 1 (Feb 1-7, 2024)\n- Initial concept and technical feasibility study\n- Researched hand tracking APIs and accuracy requirements\n- Created basic AR scene with simple ship movement\n- Established project structure and version control\n\n## Week 2 (Feb 8-14, 2024)\n- Implemented basic enemy spawning system\n- Added collision detection for bullets and enemies\n- Created first iteration of hand gesture controls\n- Started working on spatial audio integration\n\n## Week 3 (Feb 15-21, 2024)\n- Major breakthrough with hand tracking accuracy\n- Implemented gesture-based shooting mechanics\n- Added particle effects for explosions and power-ups\n- Created basic UI system for AR space\n\n## Week 4 (Feb 22-28, 2024)\n- First playable build completed\n- Added scoring system and basic progression\n- Implemented enemy AI with different behavior patterns\n- Started beta testing with 5 close friends\n\n## Month 2 (March 2024)\n- Expanded beta testing to 25 users\n- Major refactor of hand tracking system for better accuracy\n- Added multiplayer foundation (local network only)\n- Implemented save/load system for game progress\n- Created first boss enemy with room-scale mechanics\n\n## Month 3 (April 2024)\n- Coachella project took priority, limited development\n- Fixed critical tracking bug that caused crashes\n- Added accessibility features based on user feedback\n- Optimized performance for lower-end devices\n\n## Month 4 (May 2024)\n- Back to full development after Coachella\n- Implemented networked multiplayer (up to 4 players)\n- Added leaderboard system with cloud sync\n- Created comprehensive tutorial system\n- Expanded to 50 beta testers\n\n## Month 5 (June 2024)\n- Major UI/UX overhaul based on testing feedback\n- Implemented advanced enemy types and behaviors\n- Added power-up system with spatial persistence\n- Created replay system for sharing epic moments\n\n## Month 6 (July 2024)\n- Performance optimization phase\n- Achieved stable 60fps on most devices\n- Implemented dynamic difficulty adjustment\n- Added achievements and progression system\n- Expanded beta to 100 users\n\n## Month 7 (August 2024)\n- Audio system overhaul with 3D spatial positioning\n- Created immersive sound design and music\n- Implemented haptic feedback for supported devices\n- Added customization options for ship appearance\n\n## Month 8 (September 2024)\n- Bug fixing and stability improvements\n- Created comprehensive analytics dashboard\n- Implemented A/B testing for gameplay mechanics\n- Added support for more hand gesture variations\n\n## Month 9 (October 2024)\n- Final beta testing phase with 150+ users\n- Localization support for 5 languages\n- Created marketing materials and trailer\n- Prepared for App Store submission process\n\n## Month 10 (November 2024)\n- Code freeze for release candidate\n- Final bug fixes and edge case handling\n- Created comprehensive documentation\n- Prepared launch strategy and press kit\n\n## Current Status (November 2024)\n- Release candidate ready for submission\n- 150+ beta testers providing feedback\n- 98.7% tracking accuracy achieved\n- 4.6/5 average user rating from beta\n- Targeting Q1 2025 launch\n\n## Key Learnings\n\n1. **Hand Tracking is Hard**: Accuracy varies dramatically by lighting, skin tone, and hand size. Required extensive testing and adaptation.\n\n2. **Spatial Audio is Magic**: 3D positioned audio makes AR games feel incredibly immersive. Worth the technical complexity.\n\n3. **Performance Matters**: 60fps is non-negotiable for AR. Even small drops break immersion.\n\n4. **Accessibility First**: Designing for limited mobility from the start made the game better for everyone.\n\n5. **Beta Testing is Critical**: User feedback revealed issues I never would have found alone.\n\n## Next Steps\n\n- Submit to App Store for review\n- Prepare launch marketing campaign\n- Continue beta testing until launch\n- Plan post-launch content updates\n- Explore console/PC VR versions\n\n---\n\nTotal Development Time: 10 months\nLines of Code: ~15,000\nBeta Testers: 150+\nBug Reports: 347 (312 fixed, 35 deferred)\nCoffee Consumed: Immeasurable' }
                                        }
                                    },
                                    'archived_projects': {
                                        type: 'directory',
                                        contents: {
                                            '.final_secret.txt': { type: 'file', content: 'FINAL SECRET DISCOVERED! 🔍🎯\n\nIncredible! You found the last easter egg!\n\nYou\'ve now officially explored every corner of Luke\'s virtual filesystem. Your curiosity and thoroughness are exactly the qualities needed in XR development.\n\nLuke\'s Final Message:\n\n"You\'ve discovered all the secrets, explored every directory, and read through countless files. You\'ve seen my successes, my failures, my silly memes, and my secret thoughts.\n\nThis level of curiosity and attention to detail is what makes great XR developers. The future of spatial computing needs people who:\n\n✓ Dig deep into problems\n✓ Explore every possibility\n✓ Pay attention to details others miss\n✓ Never stop asking questions\n✓ Find joy in discovery\n\nYou\'ve demonstrated all of these qualities just by exploring this filesystem.\n\nIf you\'re interested in XR development, accessibility in tech, or just want to chat about the future of spatial computing, I\'d love to connect:\n\n- LinkedIn: linkedin.com/in/lukehurd\n- Instagram: @lukehurd\n- Email: luke@lukehurd.com\n\nMention that you found ALL the easter eggs, and I\'ll know you\'re someone special.\n\nKeep exploring, keep creating, and remember: the best technology serves humanity.\n\nThanks for taking this journey through my virtual world. I hope it inspired you to build something amazing.\n\n- Luke Hurd\n\nP.S. If you build your own terminal website, hide some easter eggs of your own. The world needs more delightful surprises. 🎉"\n\n🏆 ACHIEVEMENT UNLOCKED: Ultimate Explorer 🏆\n🎭 TITLE EARNED: Master of Hidden Secrets 🎭\n✨ STATUS: Certified Filesystem Detective ✨' }
                                        }
                                    }
                                }
                            },
                            'about.txt': { 
                                type: 'file', 
                                content: `Luke Hurd - Mixed Reality Consultant, Instructor & Speaker

Creative Strategy, experience design, engineering and production for a 
multitude of AR/VR experiences for brands like National Geographic, NASA, 
Meta and more. On-site XR artist for Coachella Music Festival, Official 
Curriculum Instructor and Certification creator for Meta's Spark AR Platform.

I currently live in Kansas City, but have lived in NY, LA, ATL, and more. 
I speak at events around the world about the implications of this technology, 
the importance of involving new voices in the space and the importance that social
connection plays in this design space.

Current Role: Mixed Reality Consultant, Instructor & Speaker (2019 - Present)
Working with: Meta, Coachella, Disney, National Geographic, WMG, Advertising Week

To see a sampling of my work, follow me on <a href="https://linkedin.com/in/lukehurd">LinkedIn</a>, <a href="https://instagram.com/lukehurd">Instagram</a>, or <a href="https://www.threads.com/@lukehurd">Threads</a>.

Type 'help' for available commands or 'resume' to see my full resume.` 
                            },
                            'contact.txt': { type: 'file', content: 'Website: https://lukehurd.com\nGitHub: https://github.com/lukehurd\nLinkedIn: https://linkedin.com/in/lukehurd' },
                            '.bashrc': { type: 'file', content: '# ~/.bashrc: executed by bash(1) for non-login shells\n\n# If not running interactively, don\'t do anything\ncase $- in\n    *i*) ;;\n      *) return;;\nesac\n\n# don\'t put duplicate lines or lines starting with space in the history\nHISTCONTROL=ignoreboth\n\n# append to the history file, don\'t overwrite it\nshopt -s histappend\n\n# for setting history length see HISTSIZE and HISTFILESIZE in bash(1)\nHISTSIZE=1000\nHISTFILESIZE=2000\n\n# check the window size after each command and, if necessary,\n# update the values of LINES and COLUMNS.\nshopt -s checkwinsize\n\n# make less more friendly for non-text input files, see lesspipe(1)\n[ -x /usr/bin/lesspipe ] && eval "$(SHELL=/bin/sh lesspipe)"\n\n# set variable identifying the chroot you work in (used in the prompt below)\nif [ -z "${debian_chroot:-}" ] && [ -r /etc/debian_chroot ]; then\n    debian_chroot=$(cat /etc/debian_chroot)\nfi\n\n# set a fancy prompt (non-color, unless we know we "want" color)\ncase "$TERM" in\n    xterm-color|*-256color) color_prompt=yes;;\nesac\n\n# uncomment for a colored prompt, if the terminal has the capability; turned\n# off by default to not distract the user: the focus in a terminal window\n# should be on the output of commands, not on the prompt\n#force_color_prompt=yes\n\nif [ -n "$force_color_prompt" ]; then\n    if [ -x /usr/bin/tput ] && tput setaf 1 >&/dev/null; then\n    # We have color support; assume it\'s compliant with Ecma-48\n    # (ISO/IEC-6429). (Lack of such support is extremely rare, and such\n    # a case would tend to support setf rather than setaf.)\n    color_prompt=yes\n    else\n    color_prompt=\n    fi\nfi\n\nif [ "$color_prompt" = yes ]; then\n    PS1=\'${debian_chroot:+($debian_chroot)}\\[\\033[01;32m\\]\\u@\\h\\[\\033[00m\\]:\\[\\033[01;34m\\]\\w\\[\\033[00m\\]\\$ \'\nelse\n    PS1=\'${debian_chroot:+($debian_chroot)}\\u@\\h:\\w\\$ \'\nfi\nunset color_prompt force_color_prompt\n\n# If this is an xterm set the title to user@host:dir\ncase "$TERM" in\nxterm*|rxvt*)\n    PS1="\\[\\e]0;${debian_chroot:+($debian_chroot)}\\u@\\h: \\w\\a\\]$PS1"\n    ;;\n*)\n    ;;\nesac\n\n# enable color support of ls and also add handy aliases\nif [ -x /usr/bin/dircolors ]; then\n    test -r ~/.dircolors && eval "$(dircolors -b ~/.dircolors)" || eval "$(dircolors -b)"\n    alias ls=\'ls --color=auto\'\n    #alias dir=\'dir --color=auto\'\n    #alias vdir=\'vdir --color=auto\'\n\n    alias grep=\'grep --color=auto\'\n    alias fgrep=\'fgrep --color=auto\'\n    alias egrep=\'egrep --color=auto\'\nfi\n\n# colored GCC warnings and errors\n#export GCC_COLORS=\'error=01;31:warning=01;35:note=01;36:caret=01;32:locus=01:quote=01\'\n\n# some more ls aliases\nalias ll=\'ls -alF\'\nalias la=\'ls -A\'\nalias l=\'ls -CF\'\n\n# Add an "alert" alias for long running commands.  Use like so:\n#   sleep 10; alert\nalias alert=\'notify-send --urgency=low -i "$([ $? = 0 ] && echo terminal || echo error)" "$(history|tail -n1|sed -e \'\\\'\'s/^\\s*[0-9]\\+\\s*//;s/[;&|]\\s*alert$//\'\\\'\')" \'\n\n# Alias definitions.\n# You may want to put all your additions into a separate file like\n# ~/.bash_aliases, instead of adding them here directly.\n# See /usr/share/doc/bash-doc/examples in the bash-doc package.\n\nif [ -f ~/.bash_aliases ]; then\n    . ~/.bash_aliases\nfi\n\n# enable programmable completion features (you don\'t need to enable\n# this, if it\'s already enabled in /etc/bash.bashrc and /etc/profile\n# sources /etc/bash.bashrc).\nif ! shopt -oq posix; then\n  if [ -f /usr/share/bash-completion/bash_completion ]; then\n    . /usr/share/bash-completion/bash_completion\n  elif [ -f /etc/bash_completion ]; then\n    . /etc/bash_completion\n  fi\nfi' },
                            '.profile': { type: 'file', content: '# ~/.profile: executed by the command interpreter for login shells.\n# This file is not read by bash(1), if ~/.bash_profile or ~/.bash_login\n# exists.\n# see /usr/share/doc/bash/examples/startup-files for examples.\n# the files are located in the bash-doc package.\n\n# the default umask is set in /etc/profile; for setting the umask\n# for ssh logins, install and configure the libpam-umask package.\n#umask 022\n\n# if running bash\nif [ -n "$BASH_VERSION" ]; then\n    # include .bashrc if it exists\n    if [ -f "$HOME/.bashrc" ]; then\n    . "$HOME/.bashrc"\n    fi\nfi\n\n# set PATH so it includes user\'s private bin if it exists\nif [ -d "$HOME/bin" ] ; then\n    PATH="$HOME/bin:$PATH"\nfi\n\n# set PATH so it includes user\'s private bin if it exists\nif [ -d "$HOME/.local/bin" ] ; then\n    PATH="$HOME/.local/bin:$PATH"\nfi' },
                            '.vimrc': { type: 'file', content: '" Luke\'s vim configuration\n\n" Enable line numbers\nset number\n\n" Enable syntax highlighting\nsyntax enable\n\n" Set tab width to 4 spaces\nset tabstop=4\nset shiftwidth=4\nset expandtab\n\n" Enable auto-indentation\nset autoindent\nset smartindent\n\n" Enable search highlighting\nset hlsearch\nset incsearch\n\n" Enable mouse support\nset mouse=a\n\n" Show matching brackets\nset showmatch\n\n" Enable clipboard support\nset clipboard=unnamedplus\n\n" Set color scheme\ncolorscheme desert\n\n" Enable file type detection\nfiletype on\nfiletype plugin on\nfiletype indent on\n\n" Status line\nset laststatus=2\nset statusline=%F%m%r%h%w\\ [FORMAT=%{&ff}]\\ [TYPE=%Y]\\ [POS=%l,%v][%p%%]\\ [BUFFER=%n]\\ %{strftime(\'%c\')}\n\n" Key mappings\nmap <F2> :w<CR>\nmap <F3> :q<CR>\nmap <F4> :wq<CR>\n\n" Enable word wrap\nset wrap\nset linebreak\n\n" Set encoding\nset encoding=utf-8\n\n" Enable backspace over everything\nset backspace=indent,eol,start\n\n" Disable backup files\nset nobackup\nset noswapfile\n\n" Set history\nset history=1000\n\n" Enable wildmenu\nset wildmenu\nset wildmode=longest,list,full' },
                            '.gitconfig': { type: 'file', content: '[user]\n    name = Luke Hurd\n    email = luke@lukehurd.com\n\n[core]\n    editor = vim\n    autocrlf = input\n    safecrlf = true\n\n[push]\n    default = simple\n\n[pull]\n    rebase = false\n\n[alias]\n    st = status\n    co = checkout\n    br = branch\n    ci = commit\n    df = diff\n    lg = log --oneline --graph --decorate --all\n    unstage = reset HEAD --\n    last = log -1 HEAD\n    visual = !gitk\n\n[color]\n    ui = auto\n\n[color "branch"]\n    current = yellow reverse\n    local = yellow\n    remote = green\n\n[color "diff"]\n    meta = yellow bold\n    frag = magenta bold\n    old = red bold\n    new = green bold\n\n[color "status"]\n    added = yellow\n    changed = green\n    untracked = cyan\n\n[merge]\n    tool = vimdiff\n\n[diff]\n    tool = vimdiff\n\n[init]\n    defaultBranch = main' },
                            '.bash_history': { type: 'file', content: 'ls -la\ncd Projects\nls\ncd lukehurd.com\nls\nvim script2.js\nnpm install\ngit status\ngit add .\ngit commit -m "Updated terminal interface"\ngit push origin main\ncd ..\nls\ncd ..\nls\ncat .bashrc\nvim .bashrc\nsource .bashrc\nhistory\nps aux\ntop\nhtop\nkill -9 1234\nls -la /var/log\ntail -f /var/log/system.log\ncurl -s https://api.github.com/user\nwget https://example.com/file.txt\nssh user@server.com\nscp file.txt user@server.com:~/\nrsync -av /local/path/ user@server.com:/remote/path/\nfind . -name "*.js" -type f\ngrep -r "function" .\nawk \'{print $1}\' file.txt\nsed \'s/old/new/g\' file.txt\ntar -czf backup.tar.gz ~/Documents\nunzip archive.zip\ndf -h\ndu -sh *\nfree -m\nuptime\nwhoami\ndate\ncal\nwhich node\necho $PATH\nexport PATH=$PATH:/usr/local/bin\nalias ll=\'ls -la\'\nunalias ll\nhistory | grep git\n!!  \nsudo apt update\nsudo apt install nodejs\nnpm init -y\nnpm install express\nnode server.js\nkill %1\nbg\nfg\njobs\nnohup node server.js &\nscreen -S mysession\nscreen -r mysession\ntmux new-session -d -s mysession\ntmux attach-session -t mysession\ncd /var/www/html\nsudo chown -R $USER:$USER .\nchmod 755 index.html\nls -la' }
                        }
                    }
                }
            },
            'usr': { type: 'directory', contents: {} },
            'var': { type: 'directory', contents: {} },
            'etc': { type: 'directory', contents: {} }
        }
    }
};

// Filesystem state
export class FileSystem {
    constructor() {
        this.currentPath = '/home/me';
        
        // Load filesystem from localStorage or use default
        this.loadFromStorage();
    }
    
    // Load filesystem from localStorage
    loadFromStorage() {
        const savedFS = localStorage.getItem('lukehurd_virtualFS');
        if (savedFS) {
            try {
                const parsed = JSON.parse(savedFS);
                // Merge with default to ensure new files/folders from updates appear
                this.virtualFS = this.mergeFilesystems(virtualFS, parsed);
                console.log('Loaded filesystem from localStorage');
            } catch (e) {
                console.error('Failed to load filesystem from localStorage:', e);
                this.virtualFS = virtualFS;
            }
        } else {
            this.virtualFS = virtualFS;
        }
    }
    
    // Merge default filesystem with saved state (user content takes precedence)
    mergeFilesystems(defaultFS, savedFS) {
        const merged = JSON.parse(JSON.stringify(defaultFS)); // Deep clone
        
        // Recursively merge saved content into default
        const mergeDir = (target, source) => {
            if (!source || source.type !== 'directory') return;
            
            for (const key in source.contents) {
                if (key.startsWith('_user_')) {
                    // User-created items always win
                    target.contents[key] = source.contents[key];
                } else if (target.contents[key]) {
                    // Item exists in both - recurse if directory
                    if (target.contents[key].type === 'directory' && source.contents[key].type === 'directory') {
                        mergeDir(target.contents[key], source.contents[key]);
                    } else {
                        // User modified a default file - keep user version
                        target.contents[key] = source.contents[key];
                    }
                } else {
                    // User created new item in default directory
                    target.contents[key] = source.contents[key];
                }
            }
        };
        
        mergeDir(merged['/'], savedFS['/']);
        return merged;
    }
    
    // Save filesystem to localStorage
    saveToStorage() {
        try {
            localStorage.setItem('lukehurd_virtualFS', JSON.stringify(this.virtualFS));
            return true;
        } catch (e) {
            console.error('Failed to save filesystem to localStorage:', e);
            return false;
        }
    }
    
    // Reset filesystem to defaults
    resetToDefaults() {
        localStorage.removeItem('lukehurd_virtualFS');
        this.virtualFS = virtualFS;
        return true;
    }
    
    // Get current directory object
    getCurrentDir() {
        const parts = this.currentPath.split('/').filter(part => part);
        let current = this.virtualFS['/'];
        
        for (const part of parts) {
            if (current.contents && current.contents[part]) {
                current = current.contents[part];
            } else {
                return null;
            }
        }
        return current;
    }
    
    // Resolve path (handle relative paths, ., .., etc.)
    resolvePath(path) {
        if (path.startsWith('/')) {
            return path;
        }
        
        if (path === '.') {
            return this.currentPath;
        }
        
        if (path === '..') {
            const parts = this.currentPath.split('/').filter(part => part);
            parts.pop();
            return parts.length > 0 ? '/' + parts.join('/') : '/';
        }
        
        return this.currentPath === '/' ? '/' + path : this.currentPath + '/' + path;
    }
    
    // Get directory/file at path
    getItemAtPath(path) {
        const resolvedPath = this.resolvePath(path);
        const parts = resolvedPath.split('/').filter(part => part);
        let current = this.virtualFS['/'];
        
        for (const part of parts) {
            if (current.contents && current.contents[part]) {
                current = current.contents[part];
            } else {
                return null;
            }
        }
        return current;
    }
    
    // Change directory
    changeDirectory(path) {
        const newPath = this.resolvePath(path);
        const item = this.getItemAtPath(newPath);
        
        if (!item) {
            return { success: false, message: `cd: ${path}: No such file or directory` };
        }
        
        if (item.type !== 'directory') {
            return { success: false, message: `cd: ${path}: Not a directory` };
        }
        
        this.currentPath = newPath;
        return { success: true, path: this.currentPath };
    }
    
    // Create a file
    createFile(filename, content = '') {
        const dir = this.getCurrentDir();
        if (!dir || dir.type !== 'directory') {
            return { success: false, message: 'Invalid current directory' };
        }
        
        // Check if file already exists (check both with and without _user_ prefix)
        const userKey = '_user_' + filename;
        if (dir.contents[filename] || dir.contents[userKey]) {
            return { success: false, message: `touch: cannot create '${filename}': File exists` };
        }
        
        // Prefix user-created files with _user_ for easy identification
        const key = filename.startsWith('_user_') ? filename : userKey;
        
        dir.contents[key] = {
            type: 'file',
            content: content,
            created: new Date().toISOString()
        };
        
        this.saveToStorage();
        return { success: true, key: key, displayName: filename };
    }
    
    // Create a directory
    createDirectory(dirname) {
        const dir = this.getCurrentDir();
        if (!dir || dir.type !== 'directory') {
            return { success: false, message: 'Invalid current directory' };
        }
        
        // Check if directory already exists (check both with and without _user_ prefix)
        const userKey = '_user_' + dirname;
        if (dir.contents[dirname] || dir.contents[userKey]) {
            return { success: false, message: `mkdir: cannot create directory '${dirname}': File exists` };
        }
        
        // Prefix user-created directories with _user_
        const key = dirname.startsWith('_user_') ? dirname : userKey;
        
        dir.contents[key] = {
            type: 'directory',
            contents: {},
            created: new Date().toISOString()
        };
        
        this.saveToStorage();
        return { success: true, key: key, displayName: dirname };
    }
    
    // Remove a file or directory
    remove(name, recursive = false) {
        const dir = this.getCurrentDir();
        if (!dir || dir.type !== 'directory') {
            return { success: false, message: 'Invalid current directory' };
        }
        
        // Find the item (check both with and without _user_ prefix)
        const key = dir.contents[name] ? name : dir.contents['_user_' + name] ? '_user_' + name : null;
        
        if (!key) {
            return { success: false, message: `rm: cannot remove '${name}': No such file or directory` };
        }
        
        const item = dir.contents[key];
        
        // Check if it's a directory and recursive flag
        if (item.type === 'directory' && !recursive) {
            return { success: false, message: `rm: cannot remove '${name}': Is a directory (use rmdir or rm -r)` };
        }
        
        // Only allow removing user-created items
        if (!key.startsWith('_user_')) {
            return { success: false, message: `rm: cannot remove '${name}': Permission denied (system file)` };
        }
        
        delete dir.contents[key];
        this.saveToStorage();
        return { success: true, name: name };
    }
    
    // Remove a directory
    removeDirectory(dirname) {
        const dir = this.getCurrentDir();
        if (!dir || dir.type !== 'directory') {
            return { success: false, message: 'Invalid current directory' };
        }
        
        // Find the directory (check both with and without _user_ prefix)
        const key = dir.contents[dirname] ? dirname : dir.contents['_user_' + dirname] ? '_user_' + dirname : null;
        
        if (!key) {
            return { success: false, message: `rmdir: failed to remove '${dirname}': No such file or directory` };
        }
        
        const item = dir.contents[key];
        
        if (item.type !== 'directory') {
            return { success: false, message: `rmdir: failed to remove '${dirname}': Not a directory` };
        }
        
        // Check if directory is empty
        if (Object.keys(item.contents).length > 0) {
            return { success: false, message: `rmdir: failed to remove '${dirname}': Directory not empty` };
        }
        
        // Only allow removing user-created directories
        if (!key.startsWith('_user_')) {
            return { success: false, message: `rmdir: failed to remove '${dirname}': Permission denied (system directory)` };
        }
        
        delete dir.contents[key];
        this.saveToStorage();
        return { success: true, name: dirname };
    }
    
    // Get prompt with current directory
    getPrompt() {
        const displayPath = this.currentPath === '/home/me' ? '~' : this.currentPath.replace('/home/me', '~');
        return `[[;#4AF626;]me@lukehurd.com][[;#FFFFFF;]:${displayPath}$] `;
    }
    
    // Get path completions for tab completion
    getPathCompletions(partial) {
        let targetDir;
        let searchTerm = partial;
        
        // Handle different path scenarios
        if (partial.includes('/')) {
            // Path contains directory separators
            const lastSlash = partial.lastIndexOf('/');
            const dirPath = partial.substring(0, lastSlash + 1);
            searchTerm = partial.substring(lastSlash + 1);
            
            // Resolve the directory path
            const resolvedDir = this.resolvePath(dirPath);
            targetDir = this.getItemAtPath(resolvedDir);
        } else {
            // Simple filename/dirname in current directory
            targetDir = this.getCurrentDir();
        }
        
        if (!targetDir || targetDir.type !== 'directory') {
            return [];
        }
        
        // Get all items in the target directory
        const items = Object.keys(targetDir.contents);
        
        // Filter items that start with the search term
        const matches = items.filter(item => item.startsWith(searchTerm));
        
        // Add appropriate suffixes and prefixes
        const result = matches.map(item => {
            const itemObj = targetDir.contents[item];
            const isDir = itemObj.type === 'directory';
            
            // If the partial contained a path, prepend it
            if (partial.includes('/')) {
                const lastSlash = partial.lastIndexOf('/');
                const dirPath = partial.substring(0, lastSlash + 1);
                return dirPath + item + (isDir ? '/' : '');
            }
            
            return item + (isDir ? '/' : '');
        });
        
        return result;
    }
}

