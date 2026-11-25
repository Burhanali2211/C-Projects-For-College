"""
========================================================================================
   CAPSTONE PROJECT: SMART KASHMIR TOURISM & ITINERARY PLANNING PORTAL
   Course: 3rd Semester Computer Science / IT Capstone (100 Marks Evaluation)
   Developer & Project Lead: Burhan Ali (https://github.com/Burhanali2211)
   Features: Destination Discovery, Budget Estimation, Dynamic Itinerary, GI Advisory
========================================================================================
"""

import os
import sys

DESTINATIONS = {
    "1": {
        "name": "Gulmarg (Meadow of Flowers)",
        "elevation": "2,650 meters",
        "highlights": "World's Highest Gondola Ride (Phase 1 & 2), Skiing, Apharwat Peak, St. Mary's Church",
        "best_season": "Dec - Mar (Snow & Skiing) | May - Jul (Lush Greenery)",
        "travel_time_from_srinagar": "1.5 hours (51 km)",
        "advisory": "Pre-book Gondola tickets online 2 weeks in advance. Snow chains required in winter."
    },
    "2": {
        "name": "Pahalgam (Valley of Shepherds)",
        "elevation": "2,130 meters",
        "highlights": "Betaab Valley, Aru Valley, Baisaran (Mini Switzerland), Lidder River Rafting",
        "best_season": "Apr - Oct (Pleasant Alpine Breeze)",
        "travel_time_from_srinagar": "2.5 hours (90 km)",
        "advisory": "Local union pony/taxi required for Baisaran & Aru. Negotiate fixed DC rates."
    },
    "3": {
        "name": "Sonamarg (Meadow of Gold)",
        "elevation": "2,740 meters",
        "highlights": "Thajiwas Glacier, Zero Point, Sindh River Trout Fishing, Gateway to Ladakh",
        "best_season": "May - Oct (Glacier Trekking) | Winter (Snow Drives)",
        "travel_time_from_srinagar": "2 hours (80 km)",
        "advisory": "Zero point accessible via local union cabs. Dress in warm windcheaters."
    },
    "4": {
        "name": "Doodhpathri (Valley of Milk)",
        "elevation": "2,730 meters",
        "highlights": "Untouched Pine Forests, Shaliganga River Rapids, Pristine Rolling Meadows",
        "best_season": "May - Sep (Uncrowded Ecotourism)",
        "travel_time_from_srinagar": "1.5 hours (42 km)",
        "advisory": "Quiet pastoral retreat. Ideal for day picnics and tranquil photography."
    },
    "5": {
        "name": "Srinagar City & Dal Lake",
        "elevation": "1,585 meters",
        "highlights": "Shikara Ride, Heritage Houseboats, Mughal Gardens (Nishat/Shalimar), Old City Jamia Masjid",
        "best_season": "All Year Round (Chinar Foliage in Autumn is spectacular)",
        "travel_time_from_srinagar": "Central Hub",
        "advisory": "Take morning Shikara ride to the floating vegetable market at 6:00 AM."
    }
}

HOTEL_RATES_PER_NIGHT = {
    "1": ("Budget Guesthouse / Homestay", 1200.0),
    "2": ("Standard 3-Star Deluxe Hotel", 3500.0),
    "3": ("Luxury Resort / Premium Houseboat", 8500.0)
}

TRANSPORT_RATES_PER_DAY = {
    "1": ("Public Shared Sumo / Bus", 300.0),
    "2": ("Private Sedan (Etios/Dzire)", 2200.0),
    "3": ("Private SUV (Innova/Scorpio)", 3500.0)
}

def clear_screen():
    print("\n" * 2)

def explore_destinations():
    while True:
        print("\n=======================================================")
        print("          KASHMIR DESTINATION EXPLORER & GUIDE         ")
        print("=======================================================")
        for key, dest in DESTINATIONS.items():
            print(f" {key}. {dest['name']}")
        print(" 6. Back to Main Menu")
        print("=======================================================")
        choice = input("Select destination for details (1-6): ").strip()

        if choice == "6":
            break
        elif choice in DESTINATIONS:
            d = DESTINATIONS[choice]
            print("\n-------------------------------------------------------")
            print(f"  LOCATION        : {d['name']}")
            print(f"  ALTITUDE        : {d['elevation']}")
            print(f"  KEY ATTRACTIONS : {d['highlights']}")
            print(f"  BEST TIME VISIT : {d['best_season']}")
            print(f"  DISTANCE/TIME   : {d['travel_time_from_srinagar']}")
            print(f"  SMART ADVISORY  : {d['advisory']}")
            print("-------------------------------------------------------")
            input("\nPress Enter to continue...")
        else:
            print(">> Invalid choice! Please select 1-6.")

def calculate_tour_budget():
    print("\n=======================================================")
    print("      AUTOMATED KASHMIR TOUR BUDGET ESTIMATOR          ")
    print("=======================================================")
    
    try:
        travelers = int(input("Enter Number of Travelers: "))
        if travelers <= 0:
            print(">> Must have at least 1 traveler!")
            return
        
        days = int(input("Enter Number of Tour Days: "))
        if days <= 0:
            print(">> Days must be at least 1!")
            return
    except ValueError:
        print(">> Invalid numeric input!")
        return

    print("\nSelect Accommodation Preference:")
    print("1. Budget Guesthouse ($1,200 / night / room)")
    print("2. Deluxe 3-Star Hotel ($3,500 / night / room)")
    print("3. Luxury Resort / Houseboat ($8,500 / night / room)")
    h_choice = input("Enter choice (1-3): ").strip()
    hotel_name, room_rate = HOTEL_RATES_PER_NIGHT.get(h_choice, HOTEL_RATES_PER_NIGHT["2"])

    print("\nSelect Transport Mode:")
    print("1. Shared Public Transit ($300 / person / day)")
    print("2. Dedicated Private Sedan ($2,200 / cab / day)")
    print("3. Dedicated Private SUV ($3,500 / cab / day)")
    t_choice = input("Enter choice (1-3): ").strip()
    trans_name, trans_rate = TRANSPORT_RATES_PER_DAY.get(t_choice, TRANSPORT_RATES_PER_DAY["2"])

    # Math computation
    # Assumption: 2 persons per room
    rooms_needed = (travelers + 1) // 2
    nights = max(1, days - 1)
    total_hotel = rooms_needed * room_rate * nights
    
    # Transport calculation
    if t_choice == "1":
        total_transport = trans_rate * travelers * days
    else:
        cabs_needed = (travelers + 3) // 4
        total_transport = cabs_needed * trans_rate * days

    food_per_person_per_day = 600.0
    total_food = travelers * food_per_person_per_day * days
    activity_buffer = travelers * 1500.0 # Shikara, Gondola, pony rides buffer

    grand_total = total_hotel + total_transport + total_food + activity_buffer
    per_person = grand_total / travelers

    print("\n=======================================================")
    print("           ESTIMATED TOUR BUDGET BREAKDOWN             ")
    print("=======================================================")
    print(f"  Travel Group Size    : {travelers} Persons ({days} Days / {nights} Nights)")
    print(f"  Accommodation Tier   : {hotel_name}")
    print(f"  Transport Tier       : {trans_name}")
    print("-------------------------------------------------------")
    print(f"  1. Hotel / Lodging Cost   : Rs. {total_hotel:,.2f} ({rooms_needed} room(s))")
    print(f"  2. Cab & Travel Cost      : Rs. {total_transport:,.2f}")
    print(f"  3. Meals & Kashmiri Food  : Rs. {total_food:,.2f} (Rs. 600/day/person)")
    print(f"  4. Gondola / Activities   : Rs. {activity_buffer:,.2f} (Buffer)")
    print("-------------------------------------------------------")
    print(f"  ESTIMATED TOTAL EXPENSE   : Rs. {grand_total:,.2f}")
    print(f"  COST PER PERSON           : Rs. {per_person:,.2f}")
    print("=======================================================")
    input("\nPress Enter to return to menu...")

def generate_itinerary():
    print("\n=======================================================")
    print("           SMART ITINERARY GENERATION ENGINE           ")
    print("=======================================================")
    print("Select Preferred Tour Duration:")
    print("1. 3 Days / 2 Nights (Valley Highlights Express)")
    print("2. 5 Days / 4 Nights (Comprehensive Kashmir Circuit)")
    print("3. Back")
    choice = input("Enter choice (1-3): ").strip()

    if choice == "1":
        print("\n=======================================================")
        print("         3-DAY EXPRESS KASHMIR ITINERARY PLAN          ")
        print("=======================================================")
        print("• DAY 1: Srinagar Heritage & Dal Lake Tranquility")
        print("  - Morning  : Arrival at Srinagar Airport, check-in to Houseboat.")
        print("  - Afternoon: Visit Mughal Gardens (Nishat Bagh, Shalimar Bagh).")
        print("  - Evening  : 1-hour sunset Shikara ride across Dal Lake & Char Chinar.")
        print("\n• DAY 2: Gulmarg Alpine Wonderland")
        print("  - Morning  : 8:00 AM scenic drive to Gulmarg (51 km).")
        print("  - Midday   : Board Phase 1 & Phase 2 Gondola ride up to Apharwat Peak (13,780 ft).")
        print("  - Afternoon: Snow sledging / Golf course walking tour.")
        print("  - Evening  : Return to Srinagar for traditional Wazwan dinner.")
        print("\n• DAY 3: Pahalgam Scenic Valley & Departure")
        print("  - Morning  : Drive through saffron fields of Pampore to Pahalgam.")
        print("  - Midday   : Explore Betaab Valley and banks of Lidder River.")
        print("  - Afternoon: Souvenir shopping in Lal Chowk; transfer to Airport.")
        print("=======================================================")
    elif choice == "2":
        print("\n=======================================================")
        print("       5-DAY COMPREHENSIVE KASHMIR CIRCUIT PLAN        ")
        print("=======================================================")
        print("• DAY 1: Srinagar Arrival, Mughal Architecture & Lake Sunset")
        print("• DAY 2: Full Day Gulmarg Gondola & Alpine Snow Exploration")
        print("• DAY 3: Sonamarg Glacier Trekking & Sindh River Valley")
        print("• DAY 4: Pahalgam Overnight Stay, Aru Valley & Baisaran Meadow")
        print("• DAY 5: Saffron Shopping in Pampore & Airport Departure")
        print("=======================================================")
    input("\nPress Enter to return to menu...")

def authenticity_guide():
    print("\n=======================================================")
    print("    KASHMIRI HANDICRAFTS & SAFFRON AUTHENTICITY GUIDE  ")
    print("=======================================================")
    print("1. KASHMIRI PASHMINA SHAWLS:")
    print("   • Burn Test    : A single thread burned smells like natural hair, produces dark ash.")
    print("   • Ring Test    : Genuine ultra-fine Pashmina glides smoothly through a finger ring.")
    print("   • GI Registry  : Look for the laser-etched Kashmiri GI (Geographical Indication) label.")
    print("\n2. KASHMIR MONGRA SAFFRON (KONG):")
    print("   • Color Test   : Pure saffron takes 10-15 mins in water to release radiant golden yellow.")
    print("   • Thread Shape : Trumpet-shaped filaments with deep crimson color and flared tips.")
    print("   • Aroma vs Taste: Smells sweet like honey/hay, but tastes slightly bitter.")
    print("\n3. WALNUT WOOD CARVING:")
    print("   • Hand-chiseled from matured roots of Kashmir walnut trees; no artificial polish.")
    print("=======================================================")
    input("\nPress Enter to return to menu...")

def main():
    while True:
        print("\n=======================================================")
        print("        SMART KASHMIR TOURISM PORTAL (CAPSTONE)        ")
        print("         Project Developed by: Burhan Ali (CSE)        ")
        print("      3rd Semester Academic Capstone Project Suite     ")
        print("=======================================================")
        print("1. Explore Kashmir Tourist Destinations")
        print("2. Estimate Tour Budget (Hotels, Cabs, Food)")
        print("3. Generate Day-by-Day Customized Itinerary")
        print("4. Handicrafts & Saffron Authenticity Advisory")
        print("5. Exit Portal")
        print("=======================================================")
        choice = input("Enter your choice (1-5): ").strip()

        if choice == "1":
            explore_destinations()
        elif choice == "2":
            calculate_tour_budget()
        elif choice == "3":
            generate_itinerary()
        elif choice == "4":
            authenticity_guide()
        elif choice == "5":
            print("\nThank you for using the Smart Kashmir Tourism Portal. Khuda Hafiz!")
            break
        else:
            print(">> Invalid option! Please choose between 1 and 5.")

if __name__ == "__main__":
    main()
