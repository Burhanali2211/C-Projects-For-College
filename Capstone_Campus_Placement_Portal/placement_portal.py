"""
========================================================================================
   CAPSTONE PROJECT: UNIVERSITY AUTOMATED CAMPUS PLACEMENT & SCREENING PORTAL
   Course: 3rd Semester Computer Science / IT Capstone (100 Marks Evaluation)
   Developer & Project Lead: Burhan Ali (https://github.com/Burhanali2211)
   Features: Student Eligibility Screening, Drive Management, Shortlist Generator, Stats
========================================================================================
"""

import sys

students = [
    {
        "roll": 101,
        "name": "Burhan Ali",
        "branch": "Computer Science",
        "cgpa": 8.9,
        "backlogs": 0,
        "skills": ["Python", "C", "Java", "SQL"],
        "placed_company": None,
        "package_lpa": 0.0
    },
    {
        "roll": 102,
        "name": "Zubair Ahmad",
        "branch": "Computer Science",
        "cgpa": 7.4,
        "backlogs": 0,
        "skills": ["Java", "SQL", "HTML"],
        "placed_company": None,
        "package_lpa": 0.0
    },
    {
        "roll": 103,
        "name": "Mehak Jan",
        "branch": "Information Tech",
        "cgpa": 9.2,
        "backlogs": 0,
        "skills": ["Python", "Machine Learning", "C++"],
        "placed_company": None,
        "package_lpa": 0.0
    },
    {
        "roll": 104,
        "name": "Faizan Sheikh",
        "branch": "Electronics & Comm",
        "cgpa": 6.8,
        "backlogs": 1,
        "skills": ["C", "Embedded Systems"],
        "placed_company": None,
        "package_lpa": 0.0
    },
    {
        "roll": 105,
        "name": "Saba Qureshi",
        "branch": "Computer Science",
        "cgpa": 8.1,
        "backlogs": 0,
        "skills": ["Java", "Spring Boot", "React"],
        "placed_company": None,
        "package_lpa": 0.0
    }
]

drives = [
    {
        "id": 1,
        "company": "Google Cloud",
        "role": "Associate Cloud Engineer",
        "package_lpa": 14.5,
        "min_cgpa": 8.5,
        "max_backlogs": 0,
        "required_skill": "Python"
    },
    {
        "id": 2,
        "company": "TCS Digital",
        "role": "Systems Engineer",
        "package_lpa": 7.2,
        "min_cgpa": 7.0,
        "max_backlogs": 0,
        "required_skill": "Java"
    },
    {
        "id": 3,
        "company": "Infosys Power Programmer",
        "role": "Software Developer",
        "package_lpa": 9.0,
        "min_cgpa": 8.0,
        "max_backlogs": 0,
        "required_skill": "Java"
    },
    {
        "id": 4,
        "company": "Tech Mahindra",
        "role": "Graduate Trainee",
        "package_lpa": 4.5,
        "min_cgpa": 6.5,
        "max_backlogs": 1,
        "required_skill": "C"
    }
]

def display_all_students():
    print("\n=========================================================================================================")
    print("                                      STUDENT ACADEMIC & PLACEMENT ROSTER                                ")
    print("=========================================================================================================")
    print(f"{'Roll':<6} | {'Student Name':<16} | {'Department':<18} | {'CGPA':<6} | {'Backlogs':<8} | {'Status':<14} | {'Package'}")
    print("-" * 105)
    for s in students:
        status = f"Placed ({s['placed_company']})" if s['placed_company'] else "Seeking Job"
        pkg = f"{s['package_lpa']} LPA" if s['package_lpa'] > 0 else "-"
        print(f"{s['roll']:<6} | {s['name']:<16} | {s['branch']:<18} | {s['cgpa']:<6.2f} | {s['backlogs']:<8} | {status:<14} | {pkg}")
    print("=========================================================================================================")

def display_all_drives():
    print("\n=========================================================================================================")
    print("                                    ACTIVE ON-CAMPUS RECRUITMENT DRIVES                                  ")
    print("=========================================================================================================")
    print(f"{'ID':<4} | {'Company Name':<24} | {'Job Role':<24} | {'Package':<10} | {'Cutoff CGPA':<12} | {'Skill'}")
    print("-" * 105)
    for d in drives:
        print(f"{d['id']:<4} | {d['company']:<24} | {d['role']:<24} | {d['package_lpa']:>5.1f} LPA | {d['min_cgpa']:>10.2f}   | {d['required_skill']}")
    print("=========================================================================================================")

def automated_eligibility_screening():
    display_all_drives()
    try:
        drive_id = int(input("\nEnter Drive ID to run automated eligibility screening: "))
    except ValueError:
        print(">> Invalid ID input!")
        return

    selected_drive = None
    for d in drives:
        if d["id"] == drive_id:
            selected_drive = d
            break

    if not selected_drive:
        print(f">> Drive ID {drive_id} not found!")
        return

    print("\n=========================================================================================================")
    print(f"   SHORTLISTED CANDIDATES FOR: {selected_drive['company'].upper()} ({selected_drive['role']})")
    print(f"   Criteria: Min CGPA >= {selected_drive['min_cgpa']} | Max Backlogs <= {selected_drive['max_backlogs']} | Skill: {selected_drive['required_skill']}")
    print("=========================================================================================================")
    print(f"{'Roll':<6} | {'Candidate Name':<18} | {'Department':<18} | {'CGPA':<6} | {'Matched Skills'}")
    print("-" * 105)

    shortlisted = []
    for s in students:
        # Screening logic
        cgpa_ok = s["cgpa"] >= selected_drive["min_cgpa"]
        backlogs_ok = s["backlogs"] <= selected_drive["max_backlogs"]
        skill_ok = any(selected_drive["required_skill"].lower() in sk.lower() for sk in s["skills"])

        if cgpa_ok and backlogs_ok and skill_ok:
            shortlisted.append(s)
            skills_str = ", ".join(s["skills"])
            print(f"{s['roll']:<6} | {s['name']:<18} | {s['branch']:<18} | {s['cgpa']:<6.2f} | {skills_str}")

    print("---------------------------------------------------------------------------------------------------------")
    print(f"Total Eligible Candidates Shortlisted: {len(shortlisted)} out of {len(students)}")
    print("=========================================================================================================")

    if shortlisted:
        confirm = input("\nMark these candidates as placed with this company? (y/n): ").strip().lower()
        if confirm == 'y':
            for s in shortlisted:
                if not s["placed_company"]: # Don't overwrite if already placed
                    s["placed_company"] = selected_drive["company"]
                    s["package_lpa"] = selected_drive["package_lpa"]
            print(">> Offer letters recorded in database!")

def placement_analytics():
    total_students = len(students)
    if total_students == 0:
        print(">> No data available.")
        return

    placed_students = [s for s in students if s["placed_company"]]
    placed_count = len(placed_students)
    placement_rate = (placed_count / total_students) * 100

    highest_pkg = max([s["package_lpa"] for s in placed_students], default=0.0)
    avg_pkg = (sum([s["package_lpa"] for s in placed_students]) / placed_count) if placed_count > 0 else 0.0

    print("\n=======================================================")
    print("          CAMPUS PLACEMENT PERFORMANCE METRICS         ")
    print("=======================================================")
    print(f"  Total Enrolled Final-Year Students : {total_students}")
    print(f"  Successfully Placed Students       : {placed_count}")
    print(f"  Current Campus Placement Rate      : {placement_rate:.1f}%")
    print(f"  Highest Package Offered (CTC)      : {highest_pkg:.2f} LPA")
    print(f"  Average Campus Package (CTC)       : {avg_pkg:.2f} LPA")
    print("=======================================================")

def main():
    while True:
        print("\n=======================================================")
        print("     UNIVERSITY AUTOMATED PLACEMENT PORTAL (CAPSTONE)  ")
        print("          Project Developed by: Burhan Ali (CSE)       ")
        print("       3rd Semester Academic Capstone Project Suite    ")
        print("=======================================================")
        print("1. View Student Academic & Placement Roster")
        print("2. View Active Company Recruitment Drives")
        print("3. Run Automated Eligibility Screening Engine")
        print("4. View Campus Placement Analytics & CTC Metrics")
        print("5. Exit Portal")
        print("=======================================================")
        choice = input("Enter choice (1-5): ").strip()

        if choice == "1":
            display_all_students()
        elif choice == "2":
            display_all_drives()
        elif choice == "3":
            automated_eligibility_screening()
        elif choice == "4":
            placement_analytics()
        elif choice == "5":
            print("\nExiting Placement Portal. Wishing bright careers to all students!")
            break
        else:
            print(">> Invalid choice! Please select 1-5.")

if __name__ == "__main__":
    main()
