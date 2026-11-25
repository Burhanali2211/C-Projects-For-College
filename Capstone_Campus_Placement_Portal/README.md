# 🎓 University Automated Campus Placement & Career Portal (Capstone Project)
> **Academic Level**: 3rd Semester Computer Science & Engineering / IT (100-Mark Capstone Evaluation)  
> **Project Author & Lead**: [Burhan Ali](https://github.com/Burhanali2211)  
> **Repository**: [https://github.com/Burhanali2211/C-Projects-For-College](https://github.com/Burhanali2211/C-Projects-For-College)  

---

## 📑 Executive Summary
The **University Automated Campus Placement & Career Portal** is a decision-support automation system engineered to streamline corporate campus recruitments. It replaces manual, error-prone spreadsheet filtering with an **Automated Eligibility Screening Engine** that screens students against company-specific criteria (CGPA cutoff, active backlogs threshold, and technical skill requirements) and generates offer-tracking analytics.

### Core Modules:
1. **Student Academic Roster**: Maintains student profiles, CGPA, backlogs, technical skill tags, and employment status.
2. **Corporate Drive Registry**: Configurable drive parameters (Company name, CTC in LPA, minimum CGPA, maximum backlogs, mandatory skills).
3. **Automated Screening & Shortlisting Engine**: Multi-parameter logical filtering ($O(N)$ candidate verification).
4. **CTC & Placement Metrics Dashboard**: Instant readout of placement percentage, highest package, and average campus salary.

---

## 🛠️ How to Run
```bash
cd Capstone_Campus_Placement_Portal
python placement_portal.py
```

---

## 🧠 Teacher Sabotage Guide (10 Code Traps & How to Fix Them)
1. **Teacher edits CGPA filter**: `s["cgpa"] <= min_cgpa` instead of `>=`. Fix: Check `>= min_cgpa`.
2. **Teacher allows students with backlogs into zero-backlog drive**: Fix: Enforce `s["backlogs"] <= drive["max_backlogs"]`.
3. **Teacher introduces case-sensitive skill mismatch**: E.g. "python" doesn't match "Python". Fix: Use `.lower()` normalization.
4. **Teacher introduces division by zero in average package**: Handled! Checked `if placed_count > 0`.
5. **Teacher overwrites existing offer letters**: Fix: `if not s["placed_company"]` protects existing placements.
6. **Teacher inputs letters into drive ID**: Handled via `try...except ValueError`.
7. **Teacher searches non-existent drive**: Fix: Validates `if not selected_drive`.
8. **Teacher changes float formatting**: Fix: Format with `:>5.1f LPA`.
9. **Teacher alters loop exit**: Fix: Terminate with `break` on option 5.
10. **Teacher introduces unbound local variable**: Handled by scoping variables cleanly.

---

## 🎓 100-Mark Capstone Defense Script
- **Opening**: *"Good morning respected Evaluators. My name is **Burhan Ali**. Today I am presenting my 3rd Semester Capstone Project: the **University Automated Campus Placement & Career Portal**."*
- **Problem Statement**: *"Manual candidate shortlisting across hundreds of applicants with differing backlogs, GPA criteria, and skillsets is prone to human error and bias. This portal provides algorithmic screening, instant shortlists, and real-time CTC placement analytics."*
- **Live Demo**:
  - Show student roster (highlight Burhan Ali with 8.9 CGPA and Python skill).
  - Show corporate drives (Google Cloud requires 8.5 CGPA and Python; Tech Mahindra allows 1 backlog).
  - Run Automated Screening on Drive 1 (Google Cloud) $\to$ shows shortlisted candidates Burhan Ali and Mehak Jan!
  - Generate offer letters and view Placement Metrics showing average and highest CTC.
- **Conclusion**: *"The system can be integrated with university LDAP / ERP databases to scale across an entire university."*

---
*Created by [Burhan Ali](https://github.com/Burhanali2211) | 3rd Semester Capstone Project Suite*
