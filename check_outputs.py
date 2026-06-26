import pandas as pd
import argparse
import os
from datetime import datetime

def compare_url_csvs(first_csv, second_csv, output_csv):
    """
    Robustly compares two CSVs and finds URLs in the second not present in the first.
    Handles whitespace, case-sensitivity, and missing values.
    """
    try:
        print(f"--- Comparison Started at {datetime.now().strftime('%H:%M:%S')} ---")
        
        # Load datasets
        df1 = pd.read_csv(first_csv)
        df2 = pd.read_csv(second_csv)
        
        # Identify 'URL' column (case-insensitive search for the header)
        col1 = next((c for c in df1.columns if c.lower() == 'url'), None)
        col2 = next((c for c in df2.columns if c.lower() == 'url'), None)
        
        if not col1 or not col2:
            print(f"Error: Could not find 'URL' column. Columns found: {list(df1.columns)} vs {list(df2.columns)}")
            return

        # 1. NORMALIZE DATA (The fix for 'missing' entries)
        # We convert to string, strip spaces, and lowercase. 
        # Using a set for df1 gives us O(1) lookup time.
        base_urls = set(
            df1[col1].dropna().astype(str).str.strip().str.lower()
        )

        # 2. FILTER SECOND CSV
        # We create a boolean mask by applying the same normalization to df2
        def is_new(val):
            if pd.isna(val): return False
            return str(val).strip().lower() not in base_urls

        not_in_first = df2[df2[col2].apply(is_new)]

        # 3. OUTPUT
        if not not_in_first.empty:
            # Sort by URL for cleanliness
            not_in_first = not_in_first.sort_values(by=col2)
            not_in_first.to_csv(output_csv, index=False)
            print(f"Success! Found {len(not_in_first)} new entries.")
            print(f"Saved to: {os.path.abspath(output_csv)}")
        else:
            print("No differences found. Everything in File 2 exists in File 1.")

    except Exception as e:
        print(f"Critical Error: {e}")

def main():
    parser = argparse.ArgumentParser(description='Compare URLs between two CSV files.')
    parser.add_argument('first', help='Base CSV file (e.g., following.csv)')
    parser.add_argument('second', help='CSV to check against base (e.g., followers.csv)')
    parser.add_argument('-o', '--output', help='Output filename', 
                        default=f"diff_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv")

    args = parser.parse_args()

    if not os.path.exists(args.first) or not os.path.exists(args.second):
        print("Error: One or both input files do not exist.")
        return

    compare_url_csvs(args.first, args.second, args.output)

if __name__ == "__main__":
    main()
    
    
