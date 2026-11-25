# 🏔️ Smart Kashmir Tourism & Itinerary Planning Portal (Capstone Project)
> **Academic Level**: 3rd Semester Computer Science & Engineering / IT (100-Mark Capstone Evaluation)  
> **Project Author & Lead**: [Burhan Ali](https://github.com/Burhanali2211)  
> **Repository**: [https://github.com/Burhanali2211/C-Projects-For-College](https://github.com/Burhanali2211/C-Projects-For-College)  

---

## 📑 Executive Summary
The **Smart Kashmir Tourism Portal** is an end-to-end interactive decision-support system built to streamline travel planning for visitors to the Kashmir Valley. It addresses major pain points in regional tourism: opaque pricing, complex multi-tier cab and hotel bookings, lack of authentic GI-certified handicraft awareness, and unguided route planning across alpine destinations (Gulmarg, Pahalgam, Sonamarg, Doodhpathri, Srinagar).

### Core Functional Modules:
1. **Alpine Destination Knowledgebase**: Curated geographic, elevation, travel distance, and seasonal advisories.
2. **Automated Tour Budget Engine**: Algorithmic cost calculation dynamically factoring group size, room occupancy math ($(N+1)//2$), cab capacities ($(N+3)//4$), food stipends, and activity buffers.
3. **Dynamic Itinerary Generator**: Custom day-by-day schedules (3-Day Express vs. 5-Day Circuit).
4. **GI Handicrafts & Saffron Authenticity Verification**: Practical verification tests (Pashmina burn & ring tests, Saffron water dissolution test).

---

## 🛠️ How to Run
```bash
cd Capstone_Kashmir_Tourism_Smart_Portal
python kashmir_portal.py
```

---

## 🧠 Teacher Sabotage Guide (10 Code Traps & How to Fix Them)
1. **Teacher inputs negative travelers**: Guarded by `if travelers <= 0`.
2. **Teacher inputs 0 days**: Guarded by `if days <= 0`.
3. **Teacher breaks integer room division**: Using integer division `(travelers + 1) // 2` ensures 3 people get 2 rooms, not 1.5 rooms.
4. **Teacher inputs letters into budget**: Handled via `try...except ValueError`.
5. **Teacher removes transport calculation by cab count**: E.g. charging 8 people for 1 cab. Fix: `(travelers + 3) // 4` ensures proper cab fleet scaling.
6. **Teacher edits dictionary keys**: Fix: Keep `"1", "2", "3"` matching string inputs.
7. **Teacher causes loop freeze in destination view**: Fix: Ensure `break` is executed on option 6.
8. **Teacher flips nights calculation**: `nights = days - 1` with a minimum of 1 night.
9. **Teacher alters float formatting**: Fix: Format using `:,.2f` for currency commas.
10. **Teacher introduces key lookup crash**: Fix: Use `.get()` with safe defaults instead of raw indexing `[]`.

---

## 🎓 100-Mark Capstone Defense Script
- **Opening**: *"Good morning respected Evaluators. My name is **Burhan Ali**. Today I am presenting my 3rd Semester Capstone Project: the **Smart Kashmir Tourism & Itinerary Planning Portal**."*
- **Problem Statement**: *"Tourists visiting Kashmir frequently suffer from lack of transparent pricing models and counterfeit handicraft risks. My software serves as an algorithmic decision-support tool providing transparent budget estimation, dynamic itineraries, and GI verification guidelines."*
- **Live Demo**:
  - Open Destination Explorer $\to$ Show Gulmarg elevation and Gondola booking advisory.
  - Open Budget Estimator $\to$ Input 4 travelers for 5 days with Deluxe 3-Star and Sedan cab. Walk through the exact room and cab allocation formulas.
  - Open Itinerary Generator $\to$ Walk through the 5-day route.
  - Open Authenticity Guide $\to$ Explain the Pashmina ring test and saffron color dispersion test.
- **Conclusion**: *"This software can be extended into a full web application or mobile app with real-time GPS tracking and live booking APIs."*

---
*Created by [Burhan Ali](https://github.com/Burhanali2211) | 3rd Semester Capstone Project Suite*
