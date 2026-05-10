import { useState, useMemo } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, LineChart, Line, CartesianGrid
} from "recharts";

/* ══════════════════════════════════════════════════════════
   GLOBAL STYLES
══════════════════════════════════════════════════════════ */
const GCSS = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Space+Mono:wght@400;700&family=Rajdhani:wght@300;400;600;700&display=swap');
:root{
  --bg:#030810;--card:rgba(10,20,42,.88);--a1:#ff6b35;--a2:#00d4f0;--a3:#00e07a;
  --a4:#f5c518;--danger:#ff3b3b;--txt:#c8dff0;--dim:#6a8aaa;
  --b1:rgba(255,107,53,.25);--b2:rgba(0,212,240,.2);
  --fH:'Orbitron',monospace;--fM:'Space Mono',monospace;--fB:'Rajdhani',sans-serif;
}
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:var(--fB);background:var(--bg);color:var(--txt);min-height:100vh;overflow-x:hidden;
  background-image:radial-gradient(ellipse at 15% 85%,rgba(255,107,53,.07) 0%,transparent 55%),
    radial-gradient(ellipse at 85% 15%,rgba(0,212,240,.07) 0%,transparent 55%);}
.star{position:fixed;border-radius:50%;animation:twinkle var(--d,3s) ease-in-out infinite var(--del,0s);}
@keyframes twinkle{0%,100%{opacity:var(--min,.2)}50%{opacity:var(--max,1)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes orbGlow{0%,100%{box-shadow:0 0 10px rgba(255,107,53,.5)}50%{box-shadow:0 0 24px rgba(0,212,240,.7)}}
@keyframes pulseG{0%,100%{box-shadow:0 0 0 0 rgba(0,224,122,.6)}50%{box-shadow:0 0 0 6px transparent}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
::-webkit-scrollbar{width:5px;height:5px;}
::-webkit-scrollbar-track{background:rgba(0,0,0,.2);}
::-webkit-scrollbar-thumb{background:rgba(255,107,53,.4);border-radius:3px;}
::-webkit-scrollbar-thumb:hover{background:var(--a1);}
`;

/* ══════════════════════════════════════════════════════════
   MISSIONS DATABASE (37 real aerospace failures)
══════════════════════════════════════════════════════════ */
const MISSIONS = [
  {name:"Challenger STS-51-L",year:1986,agency:"NASA",vehicle:"Space Shuttle",type:"Crewed LV",category:"structural",severity:"CRITICAL",cost:3200,casualties:7,destination:"LEO",
   desc:"73 seconds after liftoff, Challenger broke apart due to O-ring seal failure in the right SRB. Cold temperatures (2°C) reduced seal elasticity, allowing hot gases to breach the External Tank.",
   root:"O-ring seal failed at cold temperatures. NASA management overrode engineer objections from Morton Thiokol. Schedule-driven culture contributed to the fatal launch decision.",
   lessons:["O-ring replaced with temperature-resilient design","Independent safety review panels established","Launch temperature constraints added to commit criteria","NASA culture overhauled to support dissenting engineers"]},
  {name:"Columbia STS-107",year:2003,agency:"NASA",vehicle:"Space Shuttle",type:"Crewed LV",category:"structural",severity:"CRITICAL",cost:4700,casualties:7,destination:"LEO",
   desc:"During re-entry Columbia disintegrated due to foam insulation damage to the Thermal Protection System. A foam piece shed at launch struck the left wing at 530 mph.",
   root:"Foam from bipod ramp struck left wing RCC panel 8. NASA management dismissed the risk as 'in-family'. No rescue or repair capability existed.",
   lessons:["External Tank foam redesigned extensively","On-orbit inspection using boom sensor mandated","ISS designated as rescue option","Return-to-Flight independent oversight created"]},
  {name:"Apollo 1 / AS-204",year:1967,agency:"NASA",vehicle:"Saturn IB",type:"Crewed LV",category:"design",severity:"CRITICAL",cost:700,casualties:3,destination:"LEO",
   desc:"Cabin fire during launch rehearsal. Pure oxygen at 16.5 psi, flammable Teflon wiring and Velcro, and an inward-opening hatch caused a catastrophic flash fire.",
   root:"Arcing wire bundle ignited flammable O2-rich environment. Inward hatch could not open under pressure. Excessive flammable materials installed during redesign.",
   lessons:["Mixed O2-N2 atmosphere adopted for pad operations","Flammable material audit and replacement across CM","Quick-opening outward hatch redesigned for 5-second egress","Block II CM incorporated all fixes"]},
  {name:"Mars Climate Orbiter",year:1999,agency:"NASA",vehicle:"Delta II",type:"Robotic Orbiter",category:"software",severity:"HIGH",cost:327,casualties:0,destination:"Mars Orbit",
   desc:"MCO was destroyed entering Mars atmosphere too low. Ground software output lbf·s but NASA expected N·s — a unit mismatch causing a 170 km trajectory deviation over 9 months.",
   root:"Imperial vs SI units mismatch in Small Forces software module. Interface control document failure and inadequate software validation.",
   lessons:["Units verification mandated in all ICDs","Metric adopted universally for NASA missions","Independent trajectory verification required","Peer review of all navigation computations"]},
  {name:"Mars Polar Lander",year:1999,agency:"NASA",vehicle:"Delta II",type:"Robotic Lander",category:"software",severity:"HIGH",cost:165,casualties:0,destination:"Mars South Pole",
   desc:"Contact lost during landing. Software interpreted leg-deployment vibrations as ground contact, shutting engines 40 m above the surface.",
   root:"Spurious sensor signals during leg deployment generated false landing signal. Testing did not include all sensor-interaction scenarios.",
   lessons:["Software must cover all sensor interaction cases","Mission-critical logic requires independent verification","Mars EDL redesigned with robust algorithms"]},
  {name:"Vanguard TV3",year:1957,agency:"US Navy",vehicle:"Vanguard",type:"Uncrewed LV",category:"propulsion",severity:"HIGH",cost:5,casualties:0,destination:"LEO",
   desc:"Two seconds after liftoff the rocket lost thrust and exploded on the pad. RP-1 fuel pressure failed in the first-stage feed line.",
   root:"Manufacturing defect or loose fitting in propellant line caused pressure loss. Insufficient ground testing under flight conditions.",
   lessons:["Propellant line inspection protocols established","Pressure transducer monitoring added to feed systems","Vanguard propulsion system redesigned"]},
  {name:"Nedelin Catastrophe (R-16)",year:1960,agency:"USSR",vehicle:"R-16 ICBM",type:"Ballistic Missile",category:"human",severity:"CRITICAL",cost:50,casualties:126,destination:"ICBM Test",
   desc:"R-16 second-stage engine ignited prematurely with ~150 personnel still on the pad. Political pressure from Marshal Nedelin to launch before the October Revolution anniversary overrode safety.",
   root:"Pyrotechnic timer malfunction during unauthorized checks. Extreme schedule pressure suppressed safety protocols.",
   lessons:["Pad evacuation mandatory before engine priming","Command authority separated from political pressure","Propellant loading and arming sequences strictly sequenced"]},
  {name:"Ariane 5 Flight 501",year:1996,agency:"ESA",vehicle:"Ariane 5",type:"Uncrewed LV",category:"software",severity:"HIGH",cost:500,casualties:0,destination:"GTO",
   desc:"37 seconds after liftoff Ariane 5 self-destructed. A 64-bit horizontal velocity value overflowed a 16-bit signed integer in the SRI, crashing both primary and backup computers.",
   root:"Operand overflow in SRI software. Ariane 4 software reused without re-qualification for Ariane 5's larger velocity envelope. Both SRIs had the identical bug.",
   lessons:["Software validation must cover full flight envelope of new vehicle","Exception handling required for all critical computations","Reused software must be fully re-qualified","Backup systems must not share identical bugs"]},
  {name:"Phobos 1 & 2",year:1988,agency:"USSR",vehicle:"Proton-K",type:"Robotic Orbiter",category:"human",severity:"HIGH",cost:200,casualties:0,destination:"Mars/Phobos",
   desc:"Phobos 1 lost when an operator uplinked a test command string that deactivated attitude thrusters. Phobos 2 reached Mars but contact was lost during Phobos approach.",
   root:"Operator error: test command without spacecraft ID transmitted during routine maintenance. Command verification protocols were absent.",
   lessons:["Command uplink verification with spacecraft ID confirmation required","Test commands prohibited in operational queues","Independent command verification procedures introduced"]},
  {name:"NOAA-19 Clean Room Drop",year:2003,agency:"NASA/NOAA",vehicle:"—",type:"Satellite (Ground)",category:"human",severity:"HIGH",cost:135,casualties:0,destination:"LEO",
   desc:"NOAA-N Prime dropped 1.5 m in the clean room when technicians rotated it with 24 bolts removed — removed by a different team without documentation.",
   root:"Configuration control failure: different team removed bolts without documentation. No lock-out/tag-out procedure existed for partial disassembly.",
   lessons:["Lock-out/tag-out mandated for all hardware configuration changes","Shift handover documentation formalized","Pre-lift checklist verification of all fasteners required"]},
  {name:"Genesis Sample Return Crash",year:2004,agency:"NASA",vehicle:"—",type:"Sample Return",category:"design",severity:"HIGH",cost:264,casualties:0,destination:"Earth Return",
   desc:"Genesis capsule hit Utah desert at 311 km/h because a g-switch accelerometer was installed backwards, preventing parachute deployment.",
   root:"G-switch sensing direction inverted. Design drawings showed correct orientation but the part was ambiguous. Independent verification not performed.",
   lessons:["Asymmetric connectors required for orientation-critical parts","Independent inspection of orientation-sensitive components mandatory","Poka-yoke design for all safety-critical components"]},
  {name:"Mars Observer",year:1993,agency:"NASA",vehicle:"Titan III/TOS",type:"Robotic Orbiter",category:"propulsion",severity:"HIGH",cost:813,casualties:0,destination:"Mars Orbit",
   desc:"Contact lost three days before Mars orbit insertion during propulsion pressurization. Likely rupture of a fuel line from corrosive propellant chemistry.",
   root:"Propellant system pressurization caused fuel leak or rupture. Decision to leave propellants unmixed during cruise meant system was untested before the critical MOI burn.",
   lessons:["Redundant antennas required during propulsion maneuvers","Spacecraft systems should be exercised during cruise where possible","Critical sequences need backup communication-loss modes"]},
  {name:"Titan IVB / Milstar",year:1999,agency:"USAF",vehicle:"Titan IVB/IUS",type:"Military Satellite",category:"software",severity:"HIGH",cost:1300,casualties:0,destination:"GEO",
   desc:"Milstar stranded in low elliptical orbit when IUS guidance fired at the wrong attitude. A single erroneous digit in the pitch bias parameter was never caught in regression testing.",
   root:"Guidance parameter change not independently verified. Error present after software update; full regression testing not performed.",
   lessons:["Guidance parameter changes require independent numerical verification","Full regression testing after any software update","Automated parameter range checking added to upload validation"]},
  {name:"Fobos-Grunt",year:2011,agency:"Roscosmos",vehicle:"Zenit-2",type:"Robotic Sample Return",category:"software",severity:"HIGH",cost:163,casualties:0,destination:"Phobos",
   desc:"Stranded in LEO when main engine failed to fire for trans-Mars injection. A cosmic ray bit-flip in the flight computer reset the system at the critical moment.",
   root:"Heavy ion cosmic ray caused bit-flip in unprotected flight computer memory. No radiation-hardened memory with ECC was used. Watchdog recovery procedures also failed.",
   lessons:["Radiation-hardened memory with ECC required for deep-space computers","Triple-modular redundancy for critical computing nodes","Ground uplink recovery command capability required"]},
  {name:"Beagle 2 Mars Lander",year:2003,agency:"ESA/UK",vehicle:"Mars Express",type:"Robotic Lander",category:"design",severity:"HIGH",cost:73,casualties:0,destination:"Mars Surface",
   desc:"Beagle 2 successfully landed on Mars but 2-3 solar panel petals failed to open, blocking the antenna. Confirmed by MRO images in 2015.",
   root:"Petal deployment mechanism failed, likely due to airbag impact dynamics exceeding design assumptions. Testing did not reproduce all landing orientations.",
   lessons:["Landing dynamics testing must cover full orientation uncertainty","Solar array deployment tested after simulated landing shock","Antenna must not depend on solar array position for survival-mode comms"]},
  {name:"SpaceX CRS-7 / F9 Explosion",year:2015,agency:"SpaceX",vehicle:"Falcon 9",type:"Cargo LV",category:"structural",severity:"HIGH",cost:260,casualties:0,destination:"ISS",
   desc:"Falcon 9 upper stage exploded 139 s after liftoff. A steel strut with a manufacturing defect failed far below its rated load, releasing a helium pressure vessel into the LOX tank.",
   root:"2-inch strut failed with manufacturing defect. SpaceX used struts from an unqualified supplier batch rather than the qualified supplier.",
   lessons:["Safety-critical struts require 100% proof load testing","Supplier qualification must be maintained per-batch","COPVs subsequently relocated after F9 AMOS-6 explosion"]},
  {name:"Falcon 9 / AMOS-6 Explosion",year:2016,agency:"SpaceX",vehicle:"Falcon 9 FT",type:"Commercial LV",category:"propulsion",severity:"HIGH",cost:390,casualties:0,destination:"GEO",
   desc:"Falcon 9 exploded on the pad during static fire propellant loading. Subcooled LOX became trapped in the COPV carbon fiber overwrap and ignited under helium loading.",
   root:"LOX accumulated in composite fiber overwrap of COPV under subcooled propellant conditions. COPV loading procedure and design were changed.",
   lessons:["COPV redesigned with titanium liner (no carbon fiber in LOX contact)","Propellant loading temperature and sequencing adjusted","Pad 40 rebuilt; operations moved to Pad 39A during reconstruction"]},
  {name:"Schiaparelli EDM / ExoMars",year:2016,agency:"ESA/Roscosmos",vehicle:"Proton-M",type:"Robotic Lander",category:"software",severity:"HIGH",cost:300,casualties:0,destination:"Mars Surface",
   desc:"Schiaparelli crashed at 300+ km/h. IMU saturated during a 1-second rotation, causing guidance to calculate negative altitude and eject the chute 3.7 km too early.",
   root:"IMU saturation overflow produced an invalid altitude value that guidance accepted as a landed state. Saturation was not tested as a failure mode.",
   lessons:["IMU saturation must be a tested failure mode","Negative altitude outputs must be rejected by guidance logic","Redundant radar altimeter must override saturated IMU"]},
  {name:"Vikram Lander / Chandrayaan-2",year:2019,agency:"ISRO",vehicle:"GSLV Mk III",type:"Robotic Lander",category:"software",severity:"HIGH",cost:140,casualties:0,destination:"Lunar South Pole",
   desc:"Vikram deviated from planned trajectory during final descent. Software could not converge trajectory in final braking phase; contact lost 2.1 km above surface.",
   root:"Velocity deviation exceeded software error correction capacity. Chandrayaan-3 corrected with more robust landing software and expanded failure tolerance.",
   lessons:["Landing software must tolerate broader initial condition deviations","Powered descent must carry extra propellant margin for correction","Chandrayaan-3 succeeded in 2023 using lessons learned"]},
  {name:"ISRO PSLV-C39 / IRNSS-1H",year:2017,agency:"ISRO",vehicle:"PSLV-C39",type:"Navigation Satellite",category:"structural",severity:"HIGH",cost:48,casualties:0,destination:"GEO",
   desc:"IRNSS-1H failed to deploy; heat shield clamp band did not release due to a manufacturing defect, trapping the satellite inside the fairing.",
   root:"Pyrotechnic clamp band manufacturing defect. Mechanism passed pre-launch testing but failed in flight.",
   lessons:["Pyrotechnic separation systems tested at flight-representative conditions","Fairing separation QA strengthened","Redundant separation indicators to confirm fairing jettison required"]},
  {name:"Luna 15 (Moon Race)",year:1969,agency:"USSR",vehicle:"Proton-K",type:"Robotic Sample Return",category:"guidance",severity:"MEDIUM",cost:40,casualties:0,destination:"Lunar Surface",
   desc:"Luna 15 crashed on the Moon attempting to land hours before Apollo 11's return. Terrain mapping was insufficient and the lander struck a slope in Mare Crisium.",
   root:"Inadequate terrain characterization of landing site. Soviet haste to beat Apollo contributed to insufficient site slope verification.",
   lessons:["Terrain characterization required before powered descent","High-resolution reconnaissance passes required for slope verification","Terrain uncertainty margins must be incorporated in landing sequence"]},
  {name:"OrbView-1 / MicrOrbiter",year:1995,agency:"ORBIMAGE",vehicle:"Pegasus-XL",type:"Commercial Satellite",category:"propulsion",severity:"MEDIUM",cost:18,casualties:0,destination:"LEO",
   desc:"First Pegasus-XL failed when first-stage motor combustion instability coupled with aeroelastic wing bending, causing guidance divergence.",
   root:"Combustion instability in solid motor coupled with aeroelastic bending in the XL wing. Aeroelastic analysis was insufficient for the new configuration.",
   lessons:["Aeroelastic analysis required for modified vehicle configurations","Combustion stability testing at flight-representative scale required","Structural-propulsive coupling must be part of certification"]},
  {name:"ICE/ISEE-3 Ground Infrastructure Loss",year:1999,agency:"NASA",vehicle:"—",type:"Solar Wind Observer",category:"comms",severity:"LOW",cost:9,casualties:0,destination:"Heliocentric L1",
   desc:"Attempts to recapture ISEE-3 in 2014 failed when NASA had discarded the transmitter hardware needed to command it. The spacecraft was visible but silent.",
   root:"Mission planning did not preserve ground infrastructure beyond nominal mission. Hardware retired without archiving command system details.",
   lessons:["Ground infrastructure for deep-space assets must be documented and preserved","Spacecraft command capability must be documented for potential future use","Amateur/open-source communities can extend mission life with proper documentation"]},
  {name:"Intelsat 708 / Long March 3B",year:1996,agency:"CGWIC",vehicle:"Long March 3B",type:"Commercial Comms",category:"guidance",severity:"CRITICAL",cost:120,casualties:6,destination:"GEO",
   desc:"LM-3B veered off course 2 seconds after liftoff and impacted a village 1.2 km away, killing at least 6 people. Inertial platform malfunctioned at ignition.",
   root:"Guidance inertial platform malfunction caused false attitude reference. Full roll deflection resulted. Gyroscope circuit vulnerability.",
   lessons:["Inertial platform self-test required before commit-to-flight","Cleared downrange population paths required for range safety","Evacuation zones must account for off-nominal trajectories"]},
  {name:"Mars-96 / Mars 8",year:1996,agency:"Russia",vehicle:"Proton-K",type:"Robotic Orbiter",category:"propulsion",severity:"HIGH",cost:280,casualties:0,destination:"Mars Orbit",
   desc:"Russia's largest Mars mission failed when the Block D-2 upper stage underperformed during trans-Mars injection. Re-entered with plutonium RTGs onboard.",
   root:"Block D-2 engine failed to ignite properly for second burn. Fuel contamination or valve failure suspected.",
   lessons:["RTG-carrying spacecraft require upper stage engine reliability upgrades","Contingency orbit scenarios needed for hazardous-material spacecraft","Russia did not fly another dedicated Mars mission after this failure"]},
  {name:"Globalstar Satellite Anomaly",year:2007,agency:"Globalstar",vehicle:"—",type:"Comms Constellation",category:"design",severity:"HIGH",cost:890,casualties:0,destination:"LEO Constellation",
   desc:"All 48 Globalstar satellites experienced early S-band degradation. Solar array diodes and amplifiers degraded faster than predicted from trapped radiation in the South Atlantic Anomaly.",
   root:"Orbital radiation environment analysis underestimated SAA crossing dose. Component radiation testing was inadequate for actual orbit lifetime dose.",
   lessons:["Radiation environment analysis must include SAA crossing effects","Component radiation testing must reflect actual orbit lifetime dose","Antenna performance monitoring required over spacecraft lifetime"]},
  {name:"DART Rendezvous Vehicle",year:2005,agency:"NASA",vehicle:"Pegasus-XL",type:"Technology Demo",category:"software",severity:"MEDIUM",cost:110,casualties:0,destination:"LEO Rendezvous",
   desc:"DART exhausted propellant after GPS navigation malfunctioned, causing excessive thruster firings. It then collided with its target MUBLCOM satellite.",
   root:"GPS provided incorrect relative navigation solutions. Software did not validate GPS data against expected spacecraft dynamics. Propellant depleted by false-error corrections.",
   lessons:["Navigation data must be validated against physics models","GPS relative navigation must have sanity-check filters","Propellant consumption must be monitored against mission budget with hard cutoffs"]},
  {name:"Zenit-3SL / Sea Launch Failure",year:2007,agency:"Sea Launch",vehicle:"Zenit-3SL",type:"Commercial LV",category:"propulsion",severity:"HIGH",cost:225,casualties:0,destination:"GEO",
   desc:"Zenit-3SL exploded on the ocean platform after RD-171 turbopump failed at ignition. Un-ignited propellants pooled and detonated, severely damaging the Ocean Odyssey platform.",
   root:"Turbopump FOD or manufacturing defect caused turbine blade damage. Engine shutdown at ignition left pooled propellants to detonate.",
   lessons:["Turbopump FOD inspection required at manufacturing and integration","Ignition confirmation systems need sub-100ms abort response","Sea launch platform required comprehensive structural reinforcement"]},
  {name:"Hitomi (ASTRO-H) Spacecraft",year:2016,agency:"JAXA",vehicle:"H-IIA",type:"X-ray Observatory",category:"software",severity:"HIGH",cost:286,casualties:0,destination:"LEO",
   desc:"Hitomi X-ray telescope broke apart 38 days after launch. ACS commanding error with thruster polarity sign error spun the spacecraft up until solar array panels broke off.",
   root:"Star tracker error produced false attitude estimate. ACS had thruster polarity sign error — fired to amplify rotation instead of arresting it.",
   lessons:["ACS must reject star tracker outliers via cross-checking","Thruster polarity must be verified in simulation and in-flight checkout","Rate limit safeguards must cap maximum spin regardless of ACS command"]},
  {name:"Inmarsat 3-F4 / Atlas IIA",year:1998,agency:"Lockheed/Inmarsat",vehicle:"Atlas IIA",type:"Comms Satellite",category:"propulsion",severity:"HIGH",cost:350,casualties:0,destination:"GEO",
   desc:"Apogee kick motor underperformed due to a stuck thruster valve, stranding the satellite below GEO. It provided partial service from an incorrect orbit.",
   root:"Particulate contamination from manufacturing blocked the bipropellant AKM thruster valve. Propellant flow restriction reduced thrust.",
   lessons:["Propellant system cleanliness protocols tightened","Thruster valve proof testing under representative pressure and temperature required","On-orbit fuel budget analysis before each orbit-raise burn required"]},
  {name:"Naro-1 (KSLV-1) Failures",year:2009,agency:"KARI/Russia",vehicle:"Naro-1",type:"Uncrewed LV",category:"structural",severity:"HIGH",cost:200,casualties:0,destination:"LEO",
   desc:"South Korea's first rocket attempt failed when one fairing half did not separate. Second attempt exploded 137s after launch from combustion instability.",
   root:"First flight: fairing separation mechanism failed. Second flight: first-stage engine combustion instability. Insufficient system-level testing of bi-national components.",
   lessons:["Fairing separation mechanism tested with flight-representative pyrotechnics","Bi-national integration requires joint system-level testing","Combustion stability verified across full throttle range"]},
  {name:"EchoStar XIX / HS-702 Malfunction",year:2017,agency:"EchoStar",vehicle:"—",type:"Comms Satellite",category:"design",severity:"MEDIUM",cost:400,casualties:0,destination:"GEO",
   desc:"Ka-band antennas and power subsystem degraded within 3 years — well before 15-year design life — due to underestimated thermal cycling from GEO eclipse cycles.",
   root:"Thermal analysis did not adequately model antenna panel temperature swings through GEO eclipse cycles.",
   lessons:["Thermal analysis must include eclipse cycle-induced thermal fatigue","Component-level thermal cycling testing at satellite duty cycles required","Antenna performance monitoring required for early anomaly detection"]},
  {name:"AEHF-1 Anomaly",year:2010,agency:"USAF/Lockheed",vehicle:"Atlas V 531",type:"Military Comms",category:"propulsion",severity:"HIGH",cost:1750,casualties:0,destination:"GEO",
   desc:"AEHF-1 apogee engine blocked by a Teflon fragment, stranding the satellite. Recovered over 14 months using Hall thrusters — a remarkable orbital recovery.",
   root:"Teflon tubing fragment lodged in LAE filter during satellite integration. Not detected in pre-launch propulsion system testing.",
   lessons:["Post-integration propellant system flush and filter inspection required","Teflon tubing specifications tightened to prevent particle generation","Hall thruster backup orbit-raising capability added to future GEO satellites"]},
  {name:"Chandrayaan-1 Mission End",year:2008,agency:"ISRO",vehicle:"PSLV-C11",type:"Lunar Orbiter",category:"environmental",severity:"MEDIUM",cost:80,casualties:0,destination:"Lunar Orbit",
   desc:"ISRO's first lunar mission ended after 312 days — 40% of planned 2-year life. Severe overheating damaged star trackers and computers; communication was eventually lost.",
   root:"Thermal control system unable to cope with lunar polar orbit environment. Temperature exceeded design by 50°C. Solar arrays degraded faster than predicted from radiation.",
   lessons:["Lunar orbit thermal environment requires more conservative design margins","Radiation-hardened electronics critical for extended lunar operations","Lessons incorporated into Chandrayaan-2 and -3 thermal design"]},
  {name:"JAXA H3 / ALOS-3 Failure",year:2023,agency:"JAXA",vehicle:"H3",type:"Uncrewed LV",category:"propulsion",severity:"HIGH",cost:350,casualties:0,destination:"LEO",
   desc:"H3 inaugural flight failed when the second-stage LE-5B-3 engine did not ignite. JAXA issued flight termination; ALOS-3 Earth observation satellite was lost.",
   root:"Electrical fault in ignition circuit — overcurrent protection triggered due to insufficient current margin for the specific ordnance used.",
   lessons:["Ignition circuit current margin must be validated with worst-case ordnance impedance","Engine ignition system tested with flight-representative electrical harness","H3 Flight 2 succeeded in Feb 2024 after circuit redesign"]},
  {name:"Peregrine Mission One",year:2024,agency:"Astrobotic/NASA",vehicle:"Vulcan Centaur",type:"Commercial Lunar Lander",category:"propulsion",severity:"HIGH",cost:108,casualties:0,destination:"Lunar Surface",
   desc:"Propellant leak hours after launch from a faulty valve allowed helium to mix with oxidizer. Continuous venting prevented stable attitude; lunar landing was abandoned.",
   root:"Valve failed to seal properly, allowing helium pressurant into the oxidizer side. Continuous leak caused attitude disturbances and thermal asymmetry.",
   lessons:["Valve seal qualification must include full propellant chemistry compatibility","Commercial lunar payload services require robust propulsion testing","Leak detection sensors required in propulsion bay for early warning"]},
];

/* ══════════════════════════════════════════════════════════
   PHYSICS ENGINE
══════════════════════════════════════════════════════════ */
const G0 = 9.81;

function analyzeRocket(p) {
  const twr  = p.thrust / (p.grossMass * G0);
  const mr   = p.grossMass / Math.max(p.dryMass, 1);
  const dv   = p.isp * G0 * Math.log(mr);
  const sl   = p.length / Math.max(p.diameter, 0.01);
  const pf   = (p.grossMass - p.dryMass) / p.grossMass;
  const maxQ = 0.5 * 1.225 * p.maxSpeed * p.maxSpeed / 1000; // kPa
  const checks = [
    {id:"twr", label:"Thrust-to-Weight Ratio",       val:twr.toFixed(2),          target:"≥ 1.30",              pass:twr  >= 1.30,              unit:""},
    {id:"dv",  label:"Delta-V Budget (Tsiolkovsky)",  val:Math.round(dv),          target:`≥ ${p.reqDv} m/s`,   pass:dv   >= p.reqDv,            unit:" m/s"},
    {id:"sl",  label:"Slenderness Ratio L/D",         val:sl.toFixed(1),           target:"≤ 20",                pass:sl   <= 20,                 unit:""},
    {id:"pf",  label:"Propellant Mass Fraction",      val:(pf*100).toFixed(1),     target:"70–93%",              pass:pf   >= 0.70 && pf <= 0.93, unit:"%"},
    {id:"mq",  label:"Max-Q Dynamic Pressure",        val:maxQ.toFixed(1),         target:"≤ 35 kPa",            pass:maxQ <= 35,                 unit:" kPa"},
  ];
  const passed  = checks.filter(c=>c.pass).length;
  const verdict = passed === checks.length ? "PASS" : passed >= checks.length * 0.6 ? "MARGINAL" : "FAIL";
  return {checks, verdict, passed, total:checks.length, dv:Math.round(dv), twr:twr.toFixed(2)};
}

function analyzeMissile(p) {
  const propMass  = p.grossMass - p.dryMass;
  const impulse   = propMass * p.isp * G0;
  const avgThrust = impulse / Math.max(p.burnTime, 0.1);
  const rangeEst  = (avgThrust * p.burnTime * p.burnTime) / (2 * p.grossMass * 1000);
  const gLoad     = avgThrust / (p.grossMass * G0);
  const sm        = (p.cpPos - p.cgPos) / Math.max(p.caliber, 0.001);
  const checks = [
    {id:"range", label:"Estimated Range",         val:Math.round(rangeEst*10), target:`≥ ${p.reqRange} km`, pass:rangeEst*10 >= p.reqRange,    unit:" km"},
    {id:"gload", label:"Structural G-Load",        val:gLoad.toFixed(1),        target:`≤ ${p.maxG} G`,      pass:gLoad        <= p.maxG,        unit:" G"},
    {id:"sm",    label:"Static Stability Margin",  val:sm.toFixed(2),           target:"0.5–3.0 cal",        pass:sm >= 0.5 && sm <= 3.0,        unit:" cal"},
    {id:"burn",  label:"Burn Time",                val:p.burnTime.toFixed(0),   target:"≥ 10 s",             pass:p.burnTime   >= 10,            unit:" s"},
  ];
  const passed  = checks.filter(c=>c.pass).length;
  const verdict = passed === checks.length ? "PASS" : passed >= checks.length * 0.6 ? "MARGINAL" : "FAIL";
  return {checks, verdict, passed, total:checks.length};
}

function analyzeAircraft(p) {
  const wl = (p.mtow * G0) / Math.max(p.wingArea, 0.01);
  const ld = p.liftCoeff / Math.max(p.dragCoeff, 0.001);
  const vs = Math.sqrt((2 * p.mtow * G0) / (1.225 * Math.max(p.wingArea, 0.01) * Math.max(p.liftCoeff, 0.01))) * 3.6;
  const rf = p.ultimateLoad / (p.limitLoad * 1.5);
  const checks = [
    {id:"wl", label:"Wing Loading",                      val:Math.round(wl), target:"200–700 Pa",    pass:wl >= 200 && wl <= 700, unit:" Pa"},
    {id:"ld", label:"Lift-to-Drag Ratio",                val:ld.toFixed(1),  target:"≥ 10",           pass:ld >= 10,               unit:""},
    {id:"vs", label:"Stall Speed (sea level)",           val:Math.round(vs), target:"≤ 250 km/h",    pass:vs <= 250,              unit:" km/h"},
    {id:"rf", label:"Ultimate Load Reserve Factor",      val:rf.toFixed(2),  target:"≥ 1.00",         pass:rf >= 1.0,              unit:""},
  ];
  const passed  = checks.filter(c=>c.pass).length;
  const verdict = passed === checks.length ? "PASS" : passed >= checks.length * 0.6 ? "MARGINAL" : "FAIL";
  return {checks, verdict, passed, total:checks.length};
}

/* ══════════════════════════════════════════════════════════
   CONSTANTS & HELPERS
══════════════════════════════════════════════════════════ */
const CAT_COLORS = {
  propulsion:"#ff6b35", software:"#00d4f0", structural:"#f5c518",
  human:"#c080ff", guidance:"#00e07a", design:"#ff6080",
  environmental:"#80b4ff", comms:"#ffd050"
};
const SEV_COLORS = {CRITICAL:"#ff3b3b", HIGH:"#ff6b35", MEDIUM:"#f5c518", LOW:"#00e07a"};
const CHART_COLS  = ["#ff6b35","#00d4f0","#00e07a","#f5c518","#c080ff","#ff6080","#80b4ff","#ffd050"];

const sCard = {background:"rgba(10,20,42,.88)",border:"1px solid rgba(255,107,53,.25)",borderRadius:8,overflow:"hidden"};
const sPanel = (extra={})=>({...sCard,...extra});
const sPanelHead = {
  background:"rgba(255,107,53,.05)",borderBottom:"1px solid rgba(255,107,53,.12)",
  padding:"0.9rem 1.25rem",display:"flex",alignItems:"center",gap:"0.75rem"
};
const sPanelBody = {padding:"1.25rem"};
const fH = {fontFamily:"'Orbitron',monospace"};
const fM = {fontFamily:"'Space Mono',monospace"};

function Pill({cat}){
  const c = CAT_COLORS[cat]||"#888";
  return <span style={{...fM,fontSize:"0.6rem",padding:"0.15rem 0.45rem",borderRadius:3,
    background:`${c}22`,border:`1px solid ${c}55`,color:c,fontWeight:700}}>{cat.toUpperCase()}</span>;
}
function SevDot({sev}){
  const c = SEV_COLORS[sev]||"#888";
  return <span style={{display:"inline-flex",alignItems:"center",gap:5}}>
    <span style={{width:8,height:8,borderRadius:"50%",background:c,boxShadow:`0 0 6px ${c}`,display:"inline-block"}}/>
    <span style={{...fM,fontSize:"0.7rem",color:c}}>{sev}</span>
  </span>;
}

/* ══════════════════════════════════════════════════════════
   STARFIELD
══════════════════════════════════════════════════════════ */
function Starfield(){
  const stars = useMemo(()=>Array.from({length:140},(_,i)=>{
    const sz=Math.random()*2.2+0.4;
    return {id:i,sz,top:Math.random()*100,left:Math.random()*100,
      d:(Math.random()*4+1).toFixed(1),del:(Math.random()*4).toFixed(1),
      min:(Math.random()*0.15).toFixed(2),max:(Math.random()*0.7+0.3).toFixed(2),
      color:Math.random()>0.7?"rgba(180,220,255,.9)":"rgba(255,255,255,.9)"};
  }),[]);
  return <>{stars.map(s=>(
    <span key={s.id} className="star" style={{
      width:s.sz,height:s.sz,top:`${s.top}%`,left:`${s.left}%`,
      "--d":`${s.d}s`,"--del":`${s.del}s`,"--min":s.min,"--max":s.max,
      background:s.color,pointerEvents:"none"}}/>
  ))}</>;
}

/* ══════════════════════════════════════════════════════════
   DESIGN ANALYZER (Physics Engine + Claude Verdict)
══════════════════════════════════════════════════════════ */
const RD = {thrust:450000,grossMass:20000,dryMass:3500,isp:290,length:18,diameter:1.5,maxSpeed:350,reqDv:9200};
const MD = {grossMass:500,dryMass:250,isp:240,drag:2000,burnTime:20,cpPos:2.2,cgPos:1.6,caliber:0.15,reqRange:80,maxG:25};
const AD = {mtow:15000,wingArea:30,liftCoeff:1.6,dragCoeff:0.025,limitLoad:6,ultimateLoad:9};

function NumInput({label,unit,value,onChange,min,max,step=1}){
  return <div style={{display:"flex",flexDirection:"column",gap:"0.25rem"}}>
    <span style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",letterSpacing:"0.06em"}}>{label}</span>
    <div style={{display:"flex",gap:"0.4rem",alignItems:"center"}}>
      <input type="number" min={min} max={max} step={step} value={value}
        onChange={e=>onChange(parseFloat(e.target.value)||0)}
        style={{flex:1,...fH,fontSize:"0.68rem",color:"#c8dff0",
          background:"rgba(3,8,16,.8)",border:"1px solid rgba(0,212,240,.2)",
          borderRadius:4,padding:"0.4rem 0.6rem",outline:"none"}}/>
      <span style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",minWidth:32}}>{unit}</span>
    </div>
  </div>;
}

function CheckRow({c}){
  const col = c.pass ? "#00e07a" : "#ff3b3b";
  return <div style={{display:"grid",gridTemplateColumns:"1fr auto auto auto",gap:"0.6rem",
    alignItems:"center",padding:"0.55rem 1rem",borderBottom:"1px solid rgba(255,107,53,.07)",
    animation:"fadeUp .3s ease"}}>
    <span style={{fontFamily:"'Rajdhani',sans-serif",fontSize:"0.83rem"}}>{c.label}</span>
    <span style={{...fH,fontSize:"0.72rem",color:"#00d4f0"}}>{c.val}{c.unit}</span>
    <span style={{...fM,fontSize:"0.58rem",color:"#6a8aaa"}}>{c.target}</span>
    <span style={{...fH,fontSize:"0.62rem",fontWeight:700,color:col,
      background:`${col}18`,border:`1px solid ${col}44`,borderRadius:3,
      padding:"0.12rem 0.4rem",whiteSpace:"nowrap"}}>
      {c.pass ? "✓ PASS" : "✗ FAIL"}
    </span>
  </div>;
}

function VerdictBadge({v}){
  const cfg={PASS:["#00e07a","✓ STRUCTURAL PASS"],MARGINAL:["#f5c518","⚠ MARGINAL — REVIEW"],FAIL:["#ff3b3b","✗ STRUCTURAL FAIL"]}[v];
  return <div style={{textAlign:"center",padding:"1.1rem",
    border:`2px solid ${cfg[0]}`,borderRadius:8,background:`${cfg[0]}12`,animation:"fadeUp .4s ease"}}>
    <span style={{...fH,fontSize:"1.3rem",fontWeight:900,color:cfg[0]}}>{cfg[1]}</span>
  </div>;
}

function DesignAnalyzer(){
  const [type,setType] = useState("rocket");
  const [rp,setRp]     = useState(RD);
  const [mp,setMp]     = useState(MD);
  const [ap,setAp]     = useState(AD);
  const [result,setResult] = useState(null);
  const [verdict,setVerdict] = useState("");
  const [loading,setLoading] = useState(false);

  const sr = (k,v)=>setRp(p=>({...p,[k]:v}));
  const sm = (k,v)=>setMp(p=>({...p,[k]:v}));
  const sa = (k,v)=>setAp(p=>({...p,[k]:v}));

  async function run(){
    const params = type==="rocket"?rp:type==="missile"?mp:ap;
    const res    = type==="rocket"?analyzeRocket(rp):type==="missile"?analyzeMissile(mp):analyzeAircraft(ap);
    setResult(res); setLoading(true); setVerdict("");

    const prompt = `You are an expert aerospace structural analysis engineer evaluating a student ${type} design on an educational platform called AstroFlow.

PHYSICS ENGINE OUTPUT:
Overall Verdict: ${res.verdict} (${res.passed}/${res.total} checks passed)
${res.checks.map(c=>`• ${c.label}: ${c.val}${c.unit} [Target: ${c.target}] → ${c.pass?"PASS":"FAIL"}`).join("\n")}

DESIGN PARAMETERS INPUT:
${Object.entries(params).map(([k,v])=>`  ${k}: ${v}`).join("\n")}

Provide a structured engineering assessment. Be educational but technically rigorous. Use **bold** for key terms:

1. **VERDICT CONFIRMATION** — Confirm the physics verdict with a one-sentence engineering rationale.
2. **KEY FAILURE RISKS** — 2-3 specific structural or performance failure modes for this exact design, with the most critical first.
3. **Historical Parallel** — Name one real aerospace mission that failed from a similar issue (e.g., Ariane 5, Mars Climate Orbiter, Challenger) and briefly explain the connection.
4. **Design Fix** — Specific parameter changes with example numbers that would move this from the current verdict to PASS.
5. **Student Takeaway** — One fundamental aerospace engineering principle this design illustrates.

Be decisive and specific. Students should leave with a clear understanding of what's wrong and how to fix it.`;

    try {
      const r = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]})
      });
      const d  = await r.json();
      const tx = d.content?.filter(b=>b.type==="text").map(b=>b.text).join("")||"No response received.";
      setVerdict(tx);
    } catch(e) {
      setVerdict(`⚠ API Error: ${e.message}. Ensure you are using this artifact within Claude.ai.`);
    }
    setLoading(false);
  }

  const typeBtn = (t,label)=>(
    <button onClick={()=>{setType(t);setResult(null);setVerdict("");}}
      style={{...fH,fontSize:"0.65rem",fontWeight:700,padding:"0.45rem 1rem",borderRadius:6,
        cursor:"pointer",letterSpacing:"0.05em",transition:"all .2s",
        border:`1px solid ${t===type?"#ff6b35":"rgba(0,212,240,.2)"}`,
        background:t===type?"rgba(255,107,53,.15)":"transparent",
        color:t===type?"#ff6b35":"#6a8aaa"}}>{label}</button>
  );

  const IG = {display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(185px,1fr))",gap:"0.75rem"};

  return <div style={{display:"flex",flexDirection:"column",gap:"1.25rem"}}>

    {/* Type selector */}
    <div style={sCard}>
      <div style={sPanelHead}>
        <div style={{width:36,height:36,borderRadius:"50%",flexShrink:0,
          background:"linear-gradient(135deg,#ff6b35,#00d4f0)",
          display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.1rem",
          animation:"orbGlow 3s ease-in-out infinite"}}>⚙️</div>
        <div>
          <div style={{...fH,fontSize:"0.85rem",fontWeight:700,color:"#00d4f0"}}>STRUCTURAL ANALYSIS ENGINE</div>
          <div style={{...fM,fontSize:"0.6rem",color:"#6a8aaa",marginTop:2}}>
            Physics engine + Claude AI · Pass / Marginal / Fail verdict for student designs
          </div>
        </div>
      </div>
      <div style={{...sPanelBody,display:"flex",flexDirection:"column",gap:"0.6rem"}}>
        <div style={{...fM,fontSize:"0.6rem",color:"#6a8aaa",letterSpacing:"0.1em"}}>SELECT VEHICLE TYPE</div>
        <div style={{display:"flex",gap:"0.5rem",flexWrap:"wrap"}}>
          {typeBtn("rocket","🚀 ROCKET / LAUNCH VEHICLE")}
          {typeBtn("missile","🎯 MISSILE / BALLISTIC")}
          {typeBtn("aircraft","✈ AIRCRAFT / AIRFRAME")}
        </div>
      </div>
    </div>

    {/* Parameters */}
    <div style={sCard}>
      <div style={sPanelHead}>
        <div>
          <div style={{...fH,fontSize:"0.75rem",color:"#f5c518",fontWeight:700}}>DESIGN PARAMETERS</div>
          <div style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",marginTop:2}}>
            {type==="rocket" ? "Tsiolkovsky rocket equation · Structural slenderness · Max-Q dynamic pressure"
             :type==="missile" ? "Ballistic range · G-load tolerance · Static stability margin (CP–CG)"
             : "Wing loading · Lift-to-drag ratio · Stall speed · Ultimate load reserve factor"}
          </div>
        </div>
      </div>
      <div style={sPanelBody}>
        {type==="rocket" && <div style={IG}>
          <NumInput label="ENGINE THRUST" unit="N" value={rp.thrust} onChange={v=>sr("thrust",v)} min={1000} max={50000000} step={1000}/>
          <NumInput label="GROSS (LAUNCH) MASS" unit="kg" value={rp.grossMass} onChange={v=>sr("grossMass",v)} min={100} max={5000000} step={100}/>
          <NumInput label="DRY MASS (no propellant)" unit="kg" value={rp.dryMass} onChange={v=>sr("dryMass",v)} min={50} max={1000000} step={50}/>
          <NumInput label="SPECIFIC IMPULSE (Isp)" unit="s" value={rp.isp} onChange={v=>sr("isp",v)} min={100} max={500} step={1}/>
          <NumInput label="TOTAL LENGTH" unit="m" value={rp.length} onChange={v=>sr("length",v)} min={1} max={150} step={0.5}/>
          <NumInput label="BODY DIAMETER" unit="m" value={rp.diameter} onChange={v=>sr("diameter",v)} min={0.1} max={20} step={0.1}/>
          <NumInput label="MAX SPEED AT MAX-Q" unit="m/s" value={rp.maxSpeed} onChange={v=>sr("maxSpeed",v)} min={100} max={2000} step={10}/>
          <NumInput label="REQUIRED DELTA-V" unit="m/s" value={rp.reqDv} onChange={v=>sr("reqDv",v)} min={1000} max={15000} step={100}/>
        </div>}
        {type==="missile" && <div style={IG}>
          <NumInput label="GROSS MASS" unit="kg" value={mp.grossMass} onChange={v=>sm("grossMass",v)} min={10} max={50000} step={10}/>
          <NumInput label="DRY MASS" unit="kg" value={mp.dryMass} onChange={v=>sm("dryMass",v)} min={5} max={25000} step={5}/>
          <NumInput label="SPECIFIC IMPULSE" unit="s" value={mp.isp} onChange={v=>sm("isp",v)} min={100} max={400} step={5}/>
          <NumInput label="AERODYNAMIC DRAG (avg)" unit="N" value={mp.drag} onChange={v=>sm("drag",v)} min={100} max={50000} step={100}/>
          <NumInput label="BURN TIME" unit="s" value={mp.burnTime} onChange={v=>sm("burnTime",v)} min={1} max={120} step={1}/>
          <NumInput label="CP POSITION (from nose)" unit="cal" value={mp.cpPos} onChange={v=>sm("cpPos",v)} min={0.5} max={10} step={0.1}/>
          <NumInput label="CG POSITION (from nose)" unit="cal" value={mp.cgPos} onChange={v=>sm("cgPos",v)} min={0.5} max={10} step={0.1}/>
          <NumInput label="BODY CALIBER (diameter)" unit="m" value={mp.caliber} onChange={v=>sm("caliber",v)} min={0.05} max={2} step={0.01}/>
          <NumInput label="REQUIRED RANGE" unit="km" value={mp.reqRange} onChange={v=>sm("reqRange",v)} min={1} max={5000} step={5}/>
          <NumInput label="MAX G-LOAD (structural)" unit="G" value={mp.maxG} onChange={v=>sm("maxG",v)} min={5} max={100} step={1}/>
        </div>}
        {type==="aircraft" && <div style={IG}>
          <NumInput label="MAX TAKEOFF WEIGHT" unit="kg" value={ap.mtow} onChange={v=>sa("mtow",v)} min={100} max={500000} step={100}/>
          <NumInput label="WING AREA" unit="m²" value={ap.wingArea} onChange={v=>sa("wingArea",v)} min={1} max={1000} step={1}/>
          <NumInput label="MAX LIFT COEFF (CL max)" unit="" value={ap.liftCoeff} onChange={v=>sa("liftCoeff",v)} min={0.5} max={3} step={0.1}/>
          <NumInput label="ZERO-LIFT DRAG (CD0)" unit="" value={ap.dragCoeff} onChange={v=>sa("dragCoeff",v)} min={0.005} max={0.5} step={0.005}/>
          <NumInput label="LIMIT LOAD FACTOR" unit="G" value={ap.limitLoad} onChange={v=>sa("limitLoad",v)} min={1} max={15} step={0.5}/>
          <NumInput label="ULTIMATE LOAD FACTOR" unit="G" value={ap.ultimateLoad} onChange={v=>sa("ultimateLoad",v)} min={1} max={20} step={0.5}/>
        </div>}
        <div style={{display:"flex",justifyContent:"flex-end",marginTop:"0.75rem"}}>
          <button onClick={run} style={{...fH,fontSize:"0.72rem",fontWeight:900,letterSpacing:"0.1em",
            padding:"0.65rem 2rem",borderRadius:6,cursor:"pointer",border:"none",
            background:"linear-gradient(90deg,#ff6b35,#ff9a50)",color:"#fff",
            boxShadow:"0 0 0 rgba(255,107,53,0)",transition:"box-shadow .2s",
            ":hover":{boxShadow:"0 0 20px rgba(255,107,53,.5)"}}}>
            ▶ RUN STRUCTURAL ANALYSIS
          </button>
        </div>
      </div>
    </div>

    {/* Check Results */}
    {result && <>
      <div style={sCard}>
        <div style={{...sPanelHead,justifyContent:"space-between",flexWrap:"wrap",gap:"0.75rem"}}>
          <div style={{display:"flex",alignItems:"center",gap:"1rem"}}>
            <div>
              <div style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",letterSpacing:"0.08em"}}>CHECKS PASSED</div>
              <div style={{...fH,fontSize:"2rem",fontWeight:900,color:"#ff6b35",lineHeight:1}}>{result.passed}/{result.total}</div>
            </div>
          </div>
          <div style={{minWidth:260}}><VerdictBadge v={result.verdict}/></div>
        </div>
        <div>{result.checks.map(c=><CheckRow key={c.id} c={c}/>)}</div>
      </div>

      {/* Claude Verdict */}
      <div style={sCard}>
        <div style={sPanelHead}>
          <div style={{width:32,height:32,borderRadius:"50%",flexShrink:0,
            background:"linear-gradient(135deg,#ff6b35,#00d4f0)",
            display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",
            animation:"orbGlow 3s ease-in-out infinite"}}>🧠</div>
          <div>
            <div style={{...fH,fontSize:"0.82rem",fontWeight:700,color:"#00d4f0"}}>CLAUDE AI ENGINEERING VERDICT</div>
            <div style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",marginTop:2}}>
              Expert analysis · Historical failure cross-reference · Student guidance
            </div>
          </div>
        </div>
        <div style={sPanelBody}>
          <div style={{background:"rgba(3,8,16,.7)",border:"1px solid rgba(0,212,240,.2)",
            borderRadius:6,padding:"1rem",minHeight:140,
            fontFamily:"'Rajdhani',sans-serif",fontSize:"0.85rem",lineHeight:1.75,color:"#c8dff0"}}>
            {loading
              ? <span style={{...fM,fontSize:"0.72rem",color:"#6a8aaa",fontStyle:"italic",animation:"blink 1.2s step-end infinite"}}>
                  ◉ Analyzing structural parameters against aerospace engineering standards…
                </span>
              : verdict
                ? <div dangerouslySetInnerHTML={{__html:
                    verdict
                      .replace(/\*\*(.*?)\*\*/g,'<strong style="color:#ff6b35">$1</strong>')
                      .replace(/\n/g,"<br/>")}}/>
                : <span style={{...fM,fontSize:"0.7rem",color:"#6a8aaa"}}>AI verdict will appear here after analysis.</span>
            }
          </div>
        </div>
      </div>
    </>}
  </div>;
}

/* ══════════════════════════════════════════════════════════
   MISSION MODAL
══════════════════════════════════════════════════════════ */
function MissionModal({m, onClose}){
  if(!m) return null;
  return <div onClick={e=>{if(e.target===e.currentTarget)onClose();}}
    style={{position:"fixed",inset:0,background:"rgba(3,8,16,.88)",backdropFilter:"blur(8px)",
      zIndex:500,display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem"}}>
    <div style={{background:"linear-gradient(135deg,rgba(10,20,42,.98),rgba(5,12,26,.98))",
      border:"1px solid #ff6b35",borderRadius:10,width:"min(780px,95vw)",maxHeight:"88vh",
      overflowY:"auto",padding:"2rem",position:"relative",boxShadow:"0 0 60px rgba(255,107,53,.3)"}}>
      <button onClick={onClose} style={{position:"absolute",top:"1rem",right:"1rem",
        ...fM,fontSize:"0.7rem",background:"rgba(255,107,53,.15)",border:"1px solid #ff6b35",
        color:"#ff6b35",borderRadius:4,padding:"0.3rem 0.7rem",cursor:"pointer"}}>✕ CLOSE</button>
      <div style={{...fH,fontSize:"1.35rem",fontWeight:900,color:"#ff6b35",marginBottom:"0.3rem"}}>{m.name}</div>
      <div style={{...fM,fontSize:"0.62rem",color:"#6a8aaa",marginBottom:"1.25rem"}}>{m.year} · {m.agency} · {m.type}</div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.75rem",marginBottom:"1.25rem"}}>
        {[["FAILURE CATEGORY",<Pill cat={m.category}/>],
          ["SEVERITY",<SevDot sev={m.severity}/>],
          ["VEHICLE",m.vehicle],["COST LOST",`$${m.cost}M`],
          ["DESTINATION",m.destination],
          ["CASUALTIES",m.casualties>0?<span style={{color:"#ff3b3b"}}>⚠ {m.casualties} fatalities</span>:<span style={{color:"#00e07a"}}>None</span>]
        ].map(([lbl,val])=>(
          <div key={lbl} style={{background:"rgba(255,107,53,.05)",border:"1px solid rgba(255,107,53,.12)",borderRadius:6,padding:"0.7rem"}}>
            <div style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",letterSpacing:"0.08em",marginBottom:"0.3rem"}}>{lbl}</div>
            <div style={{fontSize:"0.85rem"}}>{val}</div>
          </div>
        ))}
      </div>
      {[["FAILURE DESCRIPTION",m.desc],["ROOT CAUSE",m.root]].map(([t,v])=>(
        <div key={t} style={{marginBottom:"1rem"}}>
          <div style={{...fM,fontSize:"0.62rem",color:"#00d4f0",letterSpacing:"0.1em",
            borderBottom:"1px solid rgba(0,212,240,.2)",paddingBottom:"0.3rem",marginBottom:"0.5rem"}}>{t}</div>
          <div style={{fontSize:"0.85rem",lineHeight:1.7}}>{v}</div>
        </div>
      ))}
      <div>
        <div style={{...fM,fontSize:"0.62rem",color:"#00d4f0",letterSpacing:"0.1em",
          borderBottom:"1px solid rgba(0,212,240,.2)",paddingBottom:"0.3rem",marginBottom:"0.75rem"}}>LESSONS LEARNED</div>
        <div style={{background:"rgba(0,224,122,.05)",border:"1px solid rgba(0,224,122,.2)",borderRadius:6,padding:"1rem"}}>
          {m.lessons.map((l,i)=>(
            <div key={i} style={{display:"flex",gap:"0.5rem",marginBottom:"0.4rem",fontSize:"0.8rem",lineHeight:1.5}}>
              <span style={{color:"#00e07a",flexShrink:0,fontWeight:700}}>›</span><span>{l}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>;
}

/* ══════════════════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════════════════ */
export default function AstroFlow(){
  const [tab,setTab]         = useState("dashboard");
  const [search,setSearch]   = useState("");
  const [catF,setCatF]       = useState("ALL");
  const [sevF,setSevF]       = useState("ALL");
  const [eraF,setEraF]       = useState("ALL");
  const [sort,setSort]       = useState("year-desc");
  const [modal,setModal]     = useState(null);
  const [aiPr,setAiPr]       = useState("");
  const [aiOut,setAiOut]     = useState("");
  const [aiLoad,setAiLoad]   = useState(false);
  const [designOpen,setDesignOpen] = useState(true);

  const filtered = useMemo(()=>{
    let ms = MISSIONS.filter(m=>{
      if(catF!=="ALL" && m.category!==catF) return false;
      if(sevF!=="ALL" && m.severity!==sevF) return false;
      if(eraF!=="ALL"){const [a,b]=eraF.split("-").map(Number);if(m.year<a||m.year>b)return false;}
      if(search){const q=search.toLowerCase();if(!m.name.toLowerCase().includes(q)&&!m.vehicle.toLowerCase().includes(q)&&!m.agency.toLowerCase().includes(q))return false;}
      return true;
    });
    if(sort==="year-desc") ms=[...ms].sort((a,b)=>b.year-a.year);
    else if(sort==="year-asc") ms=[...ms].sort((a,b)=>a.year-b.year);
    else if(sort==="cost-desc") ms=[...ms].sort((a,b)=>b.cost-a.cost);
    else ms=[...ms].sort((a,b)=>a.name.localeCompare(b.name));
    return ms;
  },[search,catF,sevF,eraF,sort]);

  const catData = useMemo(()=>{
    const c={};MISSIONS.forEach(m=>c[m.category]=(c[m.category]||0)+1);
    return Object.entries(c).map(([name,value])=>({name:name.toUpperCase(),value,color:CAT_COLORS[name]||"#888"}));
  },[]);
  const decData = useMemo(()=>{
    const d={};MISSIONS.forEach(m=>{const k=Math.floor(m.year/10)*10;d[k]=(d[k]||0)+1;});
    return Object.entries(d).sort((a,b)=>a[0]-b[0]).map(([k,v])=>({name:k+"s",value:v}));
  },[]);
  const totalCost = useMemo(()=>MISSIONS.reduce((s,m)=>s+m.cost,0),[]);
  const totalDeaths = useMemo(()=>MISSIONS.reduce((s,m)=>s+m.casualties,0),[]);

  async function runAI(){
    if(!aiPr.trim())return;
    setAiLoad(true);setAiOut("");
    try{
      const ctx=MISSIONS.map(m=>`${m.name}(${m.year},${m.agency}): ${m.root}`).join("\n");
      const r=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,
          system:`You are an aerospace failure analysis expert with deep knowledge of spacecraft engineering and mission failures. Database of ${MISSIONS.length} real failures:\n\n${ctx}\n\nBe concise and technically precise. Use markdown bold for key terms.`,
          messages:[{role:"user",content:aiPr}]})
      });
      const d=await r.json();
      setAiOut(d.content?.filter(b=>b.type==="text").map(b=>b.text).join("")||"No response received.");
    }catch(e){setAiOut(`⚠ API Error: ${e.message}. Ensure you are using this artifact within Claude.ai.`);}
    setAiLoad(false);
  }

  // ─── Sidebar ───────────────────────────────────────────────────
  const CATS = [...new Set(MISSIONS.map(m=>m.category))];
  const SEVS = ["CRITICAL","HIGH","MEDIUM","LOW"];
  const ERAS = [["ALL","ALL ERAS"],["1957-1969","SPACE RACE"],["1970-1989","COLD WAR"],["1990-2009","MODERN"],["2010-2024","RECENT"]];

  const tagBtn = (active,onClick,label)=>(
    <button onClick={onClick} style={{...fM,fontSize:"0.6rem",padding:"0.18rem 0.45rem",borderRadius:3,
      cursor:"pointer",transition:"all .18s",
      border:`1px solid ${active?"rgba(255,107,53,.5)":"rgba(100,130,160,.25)"}`,
      background:active?"rgba(255,107,53,.15)":"transparent",
      color:active?"#ff6b35":"#6a8aaa"}}>{label}</button>
  );

  const navLink = (t,icon,label,extra=false)=>(
    <div onClick={()=>setTab(t)} style={{display:"flex",alignItems:"center",gap:"0.5rem",
      padding:"0.45rem 0.65rem",borderRadius:6,cursor:"pointer",transition:"all .2s",
      background:tab===t?(extra?"rgba(0,224,122,.1)":"rgba(255,107,53,.12)"):"transparent",
      borderLeft:`2px solid ${tab===t?(extra?"#00e07a":"#ff6b35"):"transparent"}`,
      marginLeft:extra?"0.75rem":"0"}}>
      <span style={{fontSize:"0.85rem"}}>{icon}</span>
      <span style={{...fM,fontSize:"0.65rem",color:tab===t?(extra?"#00e07a":"#ff6b35"):"#6a8aaa",
        letterSpacing:"0.04em"}}>{label}</span>
    </div>
  );

  const statRow = (label, val)=>(
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",
      padding:"0.4rem 0.6rem",borderRadius:4,background:"rgba(255,107,53,.04)"}}>
      <span style={{...fM,fontSize:"0.6rem",color:"#6a8aaa"}}>{label}</span>
      <span style={{...fH,fontSize:"0.85rem",color:"#ff6b35"}}>{val}</span>
    </div>
  );

  // ─── Tab Content ────────────────────────────────────────────────
  const Dashboard = ()=>(
    <div style={{display:"flex",flexDirection:"column",gap:"1.25rem"}}>
      {/* KPI row */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:"1rem"}}>
        {[["🚀",MISSIONS.length,"MISSIONS INDEXED","1957–2024"],
          ["💰","$"+(totalCost/1000).toFixed(1)+"B","TOTAL COST LOST","Estimated"],
          ["⚠",totalDeaths,"FATALITIES","Confirmed"],
          ["🔴",MISSIONS.filter(m=>m.severity==="CRITICAL").length,"CRITICAL EVENTS","Max severity"],
          ["🏢",new Set(MISSIONS.map(m=>m.agency)).size,"AGENCIES","NASA, ESA, +more"],
          ["📅",new Set(MISSIONS.map(m=>Math.floor(m.year/10)*10)).size,"DECADES COVERED","1950s–2020s"],
        ].map(([icon,val,label,sub])=>(
          <div key={label} style={{...sCard,padding:"1.1rem",position:"relative",overflow:"hidden",
            clipPath:"polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))"}}>
            <div style={{position:"absolute",top:0,left:0,right:0,height:2,
              background:"linear-gradient(90deg,#ff6b35,#00d4f0)",opacity:0.7}}/>
            <div style={{fontSize:"1.4rem",marginBottom:"0.3rem"}}>{icon}</div>
            <div style={{...fH,fontSize:"1.9rem",fontWeight:900,color:"#ff6b35",lineHeight:1}}>{val}</div>
            <div style={{...fM,fontSize:"0.6rem",color:"#6a8aaa",letterSpacing:"0.08em",marginTop:"0.3rem"}}>{label}</div>
            <div style={{...fM,fontSize:"0.58rem",color:"#00d4f0",marginTop:2}}>{sub}</div>
          </div>
        ))}
      </div>
      {/* Charts */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
        <div style={{...sCard,padding:"1rem"}}>
          <div style={{...fM,fontSize:"0.62rem",color:"#6a8aaa",letterSpacing:"0.1em",marginBottom:"0.75rem"}}>FAILURE CATEGORIES</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart><Pie data={catData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
              {catData.map((e,i)=><Cell key={i} fill={e.color}/>)}
            </Pie>
            <Tooltip contentStyle={{background:"rgba(10,20,42,.95)",border:"1px solid #ff6b35",borderRadius:6,fontFamily:"'Space Mono',monospace",fontSize:"0.65rem"}}
              formatter={(v,n)=>[v+" missions",n]}/></PieChart>
          </ResponsiveContainer>
          <div style={{display:"flex",flexWrap:"wrap",gap:"0.4rem",marginTop:"0.5rem"}}>
            {catData.map(d=><div key={d.name} style={{display:"flex",alignItems:"center",gap:4}}>
              <span style={{width:8,height:8,borderRadius:"50%",background:d.color,display:"inline-block"}}/>
              <span style={{...fM,fontSize:"0.55rem",color:"#6a8aaa"}}>{d.name} ({d.value})</span>
            </div>)}
          </div>
        </div>
        <div style={{...sCard,padding:"1rem"}}>
          <div style={{...fM,fontSize:"0.62rem",color:"#6a8aaa",letterSpacing:"0.1em",marginBottom:"0.75rem"}}>FAILURES BY DECADE</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={decData} margin={{top:5,right:10,bottom:5,left:-20}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,107,53,.1)"/>
              <XAxis dataKey="name" tick={{fontFamily:"'Space Mono',monospace",fontSize:9,fill:"#6a8aaa"}}/>
              <YAxis tick={{fontFamily:"'Space Mono',monospace",fontSize:9,fill:"#6a8aaa"}}/>
              <Tooltip contentStyle={{background:"rgba(10,20,42,.95)",border:"1px solid #ff6b35",borderRadius:6,fontFamily:"'Space Mono',monospace",fontSize:"0.65rem"}}/>
              <Bar dataKey="value" fill="#ff6b35" radius={[3,3,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const MissionsDB = ()=>(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1rem",flexWrap:"wrap",gap:"0.5rem"}}>
        <div style={{...fM,fontSize:"0.68rem",color:"#6a8aaa"}}>SHOWING <span style={{color:"#00d4f0"}}>{filtered.length}</span> OF {MISSIONS.length} MISSIONS</div>
        <select value={sort} onChange={e=>setSort(e.target.value)}
          style={{...fM,fontSize:"0.65rem",background:"rgba(10,20,42,.88)",border:"1px solid rgba(255,107,53,.25)",
            color:"#c8dff0",padding:"0.3rem 0.6rem",borderRadius:4,outline:"none"}}>
          <option value="year-desc">YEAR ↓</option><option value="year-asc">YEAR ↑</option>
          <option value="cost-desc">COST ↓</option><option value="name">NAME A–Z</option>
        </select>
      </div>
      <div style={{overflowX:"auto",border:"1px solid rgba(255,107,53,.25)",borderRadius:8}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:"0.82rem"}}>
          <thead style={{background:"rgba(255,107,53,.1)"}}>
            <tr>{["MISSION","YEAR","AGENCY","VEHICLE","FAILURE TYPE","SEVERITY","COST",""].map(h=>(
              <th key={h} style={{...fM,fontSize:"0.6rem",letterSpacing:"0.08em",color:"#ff6b35",
                padding:"0.75rem 1rem",textAlign:"left",borderBottom:"1px solid rgba(255,107,53,.25)",whiteSpace:"nowrap"}}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.map((m,i)=>(
              <tr key={i} style={{cursor:"pointer"}} onClick={()=>setModal(m)}>
                <td style={{padding:"0.65rem 1rem",borderBottom:"1px solid rgba(255,107,53,.07)"}}>
                  <strong>{m.name}</strong>
                </td>
                <td style={{padding:"0.65rem 1rem",borderBottom:"1px solid rgba(255,107,53,.07)",...fM,fontSize:"0.72rem",color:"#00d4f0"}}>{m.year}</td>
                <td style={{padding:"0.65rem 1rem",borderBottom:"1px solid rgba(255,107,53,.07)",fontSize:"0.78rem"}}>{m.agency}</td>
                <td style={{padding:"0.65rem 1rem",borderBottom:"1px solid rgba(255,107,53,.07)",fontSize:"0.72rem",color:"#6a8aaa"}}>{m.vehicle}</td>
                <td style={{padding:"0.65rem 1rem",borderBottom:"1px solid rgba(255,107,53,.07)"}}><Pill cat={m.category}/></td>
                <td style={{padding:"0.65rem 1rem",borderBottom:"1px solid rgba(255,107,53,.07)"}}><SevDot sev={m.severity}/></td>
                <td style={{padding:"0.65rem 1rem",borderBottom:"1px solid rgba(255,107,53,.07)",...fM,fontSize:"0.7rem",color:"#00e07a"}}>${m.cost}M</td>
                <td style={{padding:"0.65rem 1rem",borderBottom:"1px solid rgba(255,107,53,.07)"}}>
                  <button onClick={e=>{e.stopPropagation();setModal(m);}}
                    style={{...fM,fontSize:"0.6rem",padding:"0.2rem 0.55rem",borderRadius:3,cursor:"pointer",
                      border:"1px solid rgba(0,212,240,.3)",background:"transparent",color:"#00d4f0"}}>VIEW →</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const Timeline = ()=>(
    <div>
      <div style={{...fM,fontSize:"0.62rem",color:"#6a8aaa",marginBottom:"1.5rem",letterSpacing:"0.1em"}}>
        CHRONOLOGICAL FAILURE RECORD — CLICK ANY EVENT FOR DETAIL
      </div>
      <div style={{position:"relative",paddingLeft:"2rem"}}>
        <div style={{position:"absolute",left:0,top:0,bottom:0,width:2,
          background:"linear-gradient(180deg,#ff6b35,#00d4f0,#00e07a)"}}/>
        {[...MISSIONS].sort((a,b)=>a.year-b.year).map((m,i)=>(
          <div key={i} style={{position:"relative",marginBottom:"1.1rem"}}>
            <div style={{position:"absolute",left:"-2.3rem",top:"0.2rem",width:14,height:14,
              borderRadius:"50%",border:`2px solid ${SEV_COLORS[m.severity]||"#ff6b35"}`,
              background:"#030810",boxShadow:`0 0 8px ${SEV_COLORS[m.severity]||"#ff6b35"}`}}/>
            <div onClick={()=>setModal(m)} style={{...fH,fontSize:"0.62rem",color:"#ff6b35",
              letterSpacing:"0.1em",marginBottom:"0.1rem"}}>{m.year}</div>
            <div onClick={()=>setModal(m)} style={{...sCard,padding:"0.75rem 1rem",cursor:"pointer",
              transition:"all .22s",":hover":{borderColor:"#ff6b35"}}}>
              <div style={{...fM,fontSize:"0.75rem",color:"#c8dff0",fontWeight:700,marginBottom:"0.15rem"}}>{m.name}</div>
              <div style={{fontSize:"0.75rem",color:"#6a8aaa",lineHeight:1.5,marginBottom:"0.2rem"}}>{m.desc.slice(0,120)}…</div>
              <div style={{display:"flex",gap:"0.5rem",alignItems:"center"}}>
                <Pill cat={m.category}/><SevDot sev={m.severity}/>
                <span style={{...fM,fontSize:"0.6rem",color:"#00d4f0",marginLeft:"auto"}}>{m.agency}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const Patterns = ()=>(
    <div style={{display:"flex",flexDirection:"column",gap:"1.25rem"}}>
      <div style={{...fM,fontSize:"0.62rem",color:"#6a8aaa",letterSpacing:"0.1em"}}>ROOT CAUSE PATTERN ANALYSIS — SYSTEMIC FAILURE INTELLIGENCE</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:"1rem"}}>
        {catData.sort((a,b)=>b.value-a.value).map(d=>{
          const pct=Math.round(d.value/MISSIONS.length*100);
          return <div key={d.name} style={{...sCard,padding:"1.1rem",transition:"all .3s",
            clipPath:"polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,0 100%)"}}>
            <div style={{...fM,fontSize:"0.65rem",color:"#6a8aaa",letterSpacing:"0.06em",marginBottom:"0.25rem"}}>{d.name}</div>
            <div style={{...fH,fontSize:"1.8rem",fontWeight:900,color:d.color,lineHeight:1}}>{d.value}</div>
            <div style={{...fM,fontSize:"0.62rem",color:"#00d4f0",marginTop:2}}>{pct}% of all failures</div>
            <div style={{height:4,background:"rgba(255,255,255,.06)",borderRadius:2,marginTop:"0.6rem",overflow:"hidden"}}>
              <div style={{height:"100%",width:`${pct}%`,borderRadius:2,
                background:`linear-gradient(90deg,${d.color},${d.color}88)`}}/>
            </div>
          </div>;
        })}
      </div>
      <div style={{...sCard,padding:"1.25rem"}}>
        <div style={{...fM,fontSize:"0.62rem",color:"#00e07a",letterSpacing:"0.1em",borderBottom:"1px solid rgba(0,224,122,.2)",paddingBottom:"0.4rem",marginBottom:"0.75rem"}}>KEY SYSTEMIC INSIGHTS</div>
        {["Software and guidance failures (~30% combined) are the most preventable category — requiring mandatory failure mode testing across the full state-space envelope and independent verification of all guidance parameters.",
          "Propulsion failures account for the highest financial losses. All propellant handling systems should undergo 100% proof testing; turbopump FOD inspections and filter monitoring are critical.",
          "Human factors and management override patterns (Challenger, Nedelin) demonstrate that institutional safety culture directly determines mission outcome. Independent review authority must supersede schedule pressure.",
          "Design single-point failures (Genesis g-switch, Schiaparelli IMU) are eliminated by design-for-failure, FMEA at component level, and assembly-orientation proofing.",
          "Units management (MCO: lbf·s vs N·s) requires enforced SI-only standards with automated dimensional analysis checking in all flight software interface control documents."].map((ins,i)=>(
            <div key={i} style={{display:"flex",gap:"0.6rem",marginBottom:"0.55rem",fontSize:"0.82rem",lineHeight:1.6}}>
              <span style={{color:"#00e07a",flexShrink:0,fontWeight:700}}>›</span><span>{ins}</span>
            </div>
        ))}
      </div>
    </div>
  );

  const AIAnalysis = ()=>(
    <div style={{...sCard,padding:"1.25rem"}}>
      <div style={{display:"flex",alignItems:"center",gap:"0.75rem",marginBottom:"1rem"}}>
        <div style={{width:32,height:32,borderRadius:"50%",background:"linear-gradient(135deg,#ff6b35,#00d4f0)",
          display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1rem",animation:"orbGlow 3s ease-in-out infinite"}}>🧠</div>
        <div>
          <div style={{...fH,fontSize:"0.85rem",color:"#00d4f0",fontWeight:700}}>CLAUDE — AEROSPACE FAILURE INTELLIGENCE</div>
          <div style={{...fM,fontSize:"0.6rem",color:"#6a8aaa",marginTop:2}}>claude-sonnet-4-20250514 · All {MISSIONS.length} missions in context</div>
        </div>
      </div>
      <div style={{display:"flex",flexWrap:"wrap",gap:"0.4rem",marginBottom:"0.75rem"}}>
        {[["What are the most common root causes across all missions?","Root causes"],
          ["Which failure categories led to the highest financial losses?","Cost analysis"],
          ["What systemic lessons emerge from propulsion failures?","Propulsion lessons"],
          ["Compare software failures vs structural failures in preventability.","Software vs structural"],
          ["What patterns exist in failures by decade?","Decade trends"],
          ["How did human factors contribute and what procedural changes resulted?","Human factors"],
        ].map(([prompt,label])=>(
          <button key={label} onClick={()=>setAiPr(prompt)}
            style={{...fM,fontSize:"0.6rem",padding:"0.28rem 0.65rem",borderRadius:4,cursor:"pointer",
              border:"1px solid rgba(0,212,240,.2)",background:"transparent",color:"#6a8aaa",transition:"all .2s"}}>
            {label}
          </button>
        ))}
      </div>
      <textarea value={aiPr} onChange={e=>setAiPr(e.target.value)} rows={3}
        placeholder="Ask anything about aerospace mission failures, root causes, systemic lessons, cost impacts…"
        style={{width:"100%",background:"rgba(5,12,26,.8)",border:"1px solid rgba(0,212,240,.2)",borderRadius:6,
          padding:"0.75rem 1rem",fontFamily:"'Rajdhani',sans-serif",fontSize:"0.85rem",
          color:"#c8dff0",resize:"vertical",outline:"none",marginBottom:"0.75rem"}}/>
      <div style={{display:"flex",justifyContent:"flex-end",marginBottom:"1rem"}}>
        <button onClick={runAI} disabled={aiLoad}
          style={{...fH,fontSize:"0.7rem",fontWeight:900,padding:"0.5rem 1.5rem",borderRadius:6,
            cursor:aiLoad?"not-allowed":"pointer",border:"none",
            background:"linear-gradient(90deg,#ff6b35,#ff9a50)",color:"#fff",opacity:aiLoad?.5:1,
            letterSpacing:"0.1em"}}>
          {aiLoad ? "◉ ANALYZING…" : "▶ ANALYZE"}
        </button>
      </div>
      <div style={{background:"rgba(3,8,16,.7)",border:"1px solid rgba(0,212,240,.2)",borderRadius:6,
        padding:"1rem",minHeight:130,fontFamily:"'Rajdhani',sans-serif",fontSize:"0.85rem",lineHeight:1.7}}>
        {aiLoad
          ? <span style={{...fM,fontSize:"0.72rem",color:"#6a8aaa",fontStyle:"italic",animation:"blink 1.2s step-end infinite"}}>◉ Querying mission database…</span>
          : aiOut
            ? <div dangerouslySetInnerHTML={{__html:aiOut.replace(/\*\*(.*?)\*\*/g,'<strong style="color:#ff6b35">$1</strong>').replace(/\n/g,"<br/>")}}/>
            : <span style={{...fM,fontSize:"0.7rem",color:"#6a8aaa"}}>⬆ Ask a question above. Claude will analyze patterns across all {MISSIONS.length} indexed missions.</span>
        }
      </div>
    </div>
  );

  /* ── RENDER ─────────────────────────────────────────────────── */
  return (
    <div style={{minHeight:"100vh",background:"var(--bg)",color:"var(--txt)",position:"relative"}}>
      <style>{GCSS}</style>
      <Starfield/>

      {/* HEADER */}
      <header style={{position:"sticky",top:0,zIndex:200,background:"rgba(3,8,16,.97)",
        backdropFilter:"blur(24px)",borderBottom:"1px solid rgba(255,107,53,.25)",
        padding:"0.8rem 1.75rem",display:"flex",alignItems:"center",gap:"1.25rem",
        boxShadow:"0 2px 40px rgba(255,107,53,.12)"}}>
        <div>
          <div style={{...fH,fontSize:"1.4rem",fontWeight:900,letterSpacing:"0.08em",
            background:"linear-gradient(90deg,#ff6b35 0%,#ffaa70 40%,#00d4f0 100%)",
            WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>ASTROFLOW</div>
          <div style={{...fM,fontSize:"0.6rem",color:"#6a8aaa",letterSpacing:"0.12em"}}>AEROSPACE STRUCTURAL ANALYSIS ENGINE</div>
        </div>
        <nav style={{display:"flex",gap:"0.3rem",flexWrap:"wrap"}}>
          {[["dashboard","📊 DASHBOARD"],["missions","🚀 MISSIONS DB"],["timeline","⏱ TIMELINE"],
            ["patterns","🔍 PATTERNS"],["ai","🤖 AI ANALYSIS"],["analyzer","⚙ DESIGN ANALYZER"]].map(([t,l])=>(
            <button key={t} onClick={()=>setTab(t)}
              style={{...fM,fontSize:"0.65rem",padding:"0.32rem 0.75rem",borderRadius:4,cursor:"pointer",
                border:`1px solid ${tab===t?(t==="analyzer"?"#00e07a":"#ff6b35"):"rgba(255,107,53,.22)"}`,
                background:tab===t?(t==="analyzer"?"rgba(0,224,122,.1)":"rgba(255,107,53,.1)"):"transparent",
                color:tab===t?(t==="analyzer"?"#00e07a":"#ff6b35"):"#6a8aaa",transition:"all .2s"}}>
              {l}
            </button>
          ))}
        </nav>
        <div style={{display:"flex",alignItems:"center",gap:"0.6rem",marginLeft:"auto"}}>
          <span style={{width:8,height:8,borderRadius:"50%",background:"#00e07a",animation:"pulseG 2s infinite"}}/>
          <span style={{...fM,fontSize:"0.68rem",color:"#00e07a"}}>LIVE · {MISSIONS.length} MISSIONS</span>
        </div>
      </header>

      {/* SHELL */}
      <div style={{display:"grid",gridTemplateColumns:"255px 1fr",minHeight:"calc(100vh - 56px)",position:"relative",zIndex:1}}>

        {/* SIDEBAR */}
        <aside style={{background:"rgba(5,12,26,.92)",borderRight:"1px solid rgba(255,107,53,.2)",
          padding:"1.25rem 0.9rem",display:"flex",flexDirection:"column",gap:"0.45rem",
          overflowY:"auto",maxHeight:"calc(100vh - 56px)",position:"sticky",top:56}}>

          {/* Search & Filters */}
          <div style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",letterSpacing:"0.18em",padding:"0.5rem 0.35rem 0.2rem"}}>SEARCH & FILTER</div>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="mission, vehicle, agency…"
            style={{width:"100%",background:"rgba(5,12,26,.8)",border:"1px solid rgba(0,212,240,.18)",borderRadius:4,
              padding:"0.5rem 0.7rem",...fM,fontSize:"0.68rem",color:"#c8dff0",outline:"none",marginBottom:"0.25rem"}}/>

          <div style={{background:"rgba(10,20,42,.85)",border:"1px solid rgba(0,212,240,.18)",borderRadius:6,padding:"0.7rem",marginBottom:"0.25rem"}}>
            <div style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",letterSpacing:"0.08em",marginBottom:"0.45rem"}}>FAILURE CATEGORY</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"0.3rem"}}>
              {tagBtn(catF==="ALL",()=>setCatF("ALL"),"ALL")}
              {CATS.map(c=>tagBtn(catF===c,()=>setCatF(catF===c?"ALL":c),c.toUpperCase()))}
            </div>
          </div>

          <div style={{background:"rgba(10,20,42,.85)",border:"1px solid rgba(0,212,240,.18)",borderRadius:6,padding:"0.7rem",marginBottom:"0.25rem"}}>
            <div style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",letterSpacing:"0.08em",marginBottom:"0.45rem"}}>ERA</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"0.3rem"}}>
              {ERAS.map(([v,l])=>tagBtn(eraF===v,()=>setEraF(v),l))}
            </div>
          </div>

          <div style={{background:"rgba(10,20,42,.85)",border:"1px solid rgba(0,212,240,.18)",borderRadius:6,padding:"0.7rem",marginBottom:"0.25rem"}}>
            <div style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",letterSpacing:"0.08em",marginBottom:"0.45rem"}}>SEVERITY</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:"0.3rem"}}>
              {tagBtn(sevF==="ALL",()=>setSevF("ALL"),"ALL")}
              {SEVS.map(s=>tagBtn(sevF===s,()=>setSevF(sevF===s?"ALL":s),s))}
            </div>
          </div>

          {/* Stats */}
          <div style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",letterSpacing:"0.18em",padding:"0.5rem 0.35rem 0.2rem",marginTop:"0.25rem"}}>STATISTICS</div>
          {statRow("TOTAL LOSSES", MISSIONS.length)}
          {statRow("CASUALTIES", totalDeaths)}
          {statRow("EST. COST LOST", `$${(totalCost/1000).toFixed(1)}B`)}
          {statRow("FILTERED", filtered.length)}

          {/* DESIGN ENGINE TREE */}
          <div style={{marginTop:"0.5rem",borderTop:"1px solid rgba(0,212,240,.15)",paddingTop:"0.75rem"}}>
            <div onClick={()=>setDesignOpen(o=>!o)}
              style={{display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",
                padding:"0.35rem 0.35rem",borderRadius:4}}>
              <span style={{...fM,fontSize:"0.58rem",color:"#00e07a",letterSpacing:"0.18em"}}>⚙ DESIGN ENGINE</span>
              <span style={{...fM,fontSize:"0.65rem",color:"#00e07a"}}>{designOpen?"▾":"▸"}</span>
            </div>
            {designOpen && <div style={{paddingLeft:"0.25rem",marginTop:"0.3rem",display:"flex",flexDirection:"column",gap:"0.2rem"}}>
              {navLink("analyzer","⚙","STRUCTURAL ANALYZER",true)}
              <div style={{paddingLeft:"1.75rem",display:"flex",flexDirection:"column",gap:"0.15rem"}}>
                {[["🚀","ROCKET / LV"],["🎯","MISSILE / BALLISTIC"],["✈","AIRCRAFT / AIRFRAME"]].map(([icon,lbl])=>(
                  <div key={lbl} onClick={()=>setTab("analyzer")}
                    style={{display:"flex",alignItems:"center",gap:"0.4rem",padding:"0.25rem 0.4rem",
                      cursor:"pointer",borderRadius:4,transition:"background .18s"}}>
                    <span style={{fontSize:"0.75rem"}}>{icon}</span>
                    <span style={{...fM,fontSize:"0.58rem",color:"#6a8aaa",letterSpacing:"0.04em"}}>{lbl}</span>
                  </div>
                ))}
              </div>
            </div>}
          </div>

          {/* Export */}
          <div style={{marginTop:"auto",paddingTop:"1rem"}}>
            <button onClick={()=>{
              const cats={};MISSIONS.forEach(m=>cats[m.category]=(cats[m.category]||0)+1);
              const html=`<html><head><title>AstroFlow Report</title><style>body{font-family:Rajdhani,sans-serif;background:#fff;padding:32px;max-width:1000px;margin:auto}h1{color:#ff6b35;font-family:Orbitron,monospace}table{width:100%;border-collapse:collapse}th{background:#1a1a2e;color:#fff;padding:8px 10px;font-size:.75rem}td{padding:7px 10px;border-bottom:1px solid #eee;font-size:.8rem}</style></head><body><h1>ASTROFLOW REPORT</h1><p>${MISSIONS.length} missions · $${(totalCost/1000).toFixed(1)}B lost · ${totalDeaths} casualties</p><table><thead><tr><th>MISSION</th><th>YEAR</th><th>AGENCY</th><th>CATEGORY</th><th>COST</th></tr></thead><tbody>${MISSIONS.sort((a,b)=>b.year-a.year).map(m=>`<tr><td><b>${m.name}</b></td><td>${m.year}</td><td>${m.agency}</td><td>${m.category}</td><td>$${m.cost}M</td></tr>`).join("")}</tbody></table></body></html>`;
              const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([html],{type:"text/html"}));a.download="AstroFlow_Report.html";a.click();
            }} style={{width:"100%",...fH,fontSize:"0.68rem",fontWeight:700,padding:"0.55rem",borderRadius:6,
              cursor:"pointer",background:"transparent",border:"2px solid #00d4f0",color:"#00d4f0",
              letterSpacing:"0.08em",transition:"all .2s"}}>⬇ EXPORT REPORT</button>
          </div>
        </aside>

        {/* MAIN */}
        <main style={{padding:"1.5rem",display:"flex",flexDirection:"column",gap:"1.25rem",overflowX:"hidden"}}>
          <div style={{display:"none"}}/>
          {tab==="dashboard"  && <Dashboard/>}
          {tab==="missions"   && <MissionsDB/>}
          {tab==="timeline"   && <Timeline/>}
          {tab==="patterns"   && <Patterns/>}
          {tab==="ai"         && <AIAnalysis/>}
          {tab==="analyzer"   && <DesignAnalyzer/>}
        </main>
      </div>

      {/* MODAL */}
      {modal && <MissionModal m={modal} onClose={()=>setModal(null)}/>}
    </div>
  );
}
