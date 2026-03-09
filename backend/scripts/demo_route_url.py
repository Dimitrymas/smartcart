from app.utils.google_maps import google_maps_multistop_url

def main():
    print("Generating demo route for seeded Belgrade stores...")
    
    # Simulate User at Slavija Square
    origin_lat = 44.8015
    origin_lon = 20.4664
    print(f"Origin: Slavija Square ({origin_lat}, {origin_lon})")

    # Simulate Greedy Route Order (Calculated manually for demo)
    # 1. Maxi Cvetni Trg (Closest)
    # 2. Maxi London (Next)
    # 3. Shop&Go Kosovska
    # 4. Lidl Centar (Furthest)
    
    # Simulate Greedy Route Order (Calculated manually for demo)
    # 1. Maxi Cvetni Trg (Closest)
    # 2. Maxi London (Next)
    # 3. Shop&Go Kosovska
    # 4. Lidl Centar (Furthest)
    
    # Updated to use "Name, Address" for better Google Maps labeling
    stops = [
        "Maxi Cvetni Trg, Njegoseva 1, Belgrade", 
        "Maxi United Colors, Kralja Milana 10, Belgrade", 
        "Shop&Go, Kosovska 10, Belgrade", 
        "Lidl, Bulevar Despota Stefana, Belgrade", 
    ]
    
    url = google_maps_multistop_url(origin_lat, origin_lon, stops)
    
    print("\n" + "="*50)
    print("🔗 GOOGLE MAPS ROUTE LINK:")
    print("="*50)
    print(url)
    print("="*50 + "\n")

if __name__ == "__main__":
    main()
