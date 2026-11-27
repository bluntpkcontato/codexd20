import os
import re
import json
import time
import subprocess
import sys

# Ensure deep-translator is installed
try:
    from deep_translator import GoogleTranslator
except ImportError:
    print("Installing deep-translator...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "deep-translator"])
    from deep_translator import GoogleTranslator

# Setup paths
base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) # frontend dir
root_dir = os.path.dirname(base_dir) # codex-d20 dir

spells_en_path = os.path.join(base_dir, 'src', 'data', 'spells.json')
spells_pt_path = os.path.join(base_dir, 'src', 'data', 'spells_pt.json')
translate_data_path = os.path.join(root_dir, 'translateData.js')
add_pt_desc_path = os.path.join(base_dir, 'scripts', 'add_pt_descriptions.js')

print(f"Reading spells from: {spells_en_path}", flush=True)
with open(spells_en_path, 'r', encoding='utf-8') as f:
    spells_en = json.load(f)

# Extract dictionaries from translateData.js using regex
print(f"Extracting dictionaries from: {translate_data_path}", flush=True)
with open(translate_data_path, 'r', encoding='utf-8') as f:
    translate_data_content = f.read()

def extract_js_dict(content, dict_name):
    pattern = rf'const {dict_name} = ({{.*?}});'
    match = re.search(pattern, content, re.DOTALL)
    if not match:
        return {}
    js_dict_str = match.group(1)
    js_dict_str = re.sub(r"'\s*:", r'":', js_dict_str)
    js_dict_str = re.sub(r"{\s*'", r'{"', js_dict_str)
    js_dict_str = re.sub(r",\s*'", r',"', js_dict_str)
    js_dict_str = re.sub(r"'\s*,", r'",', js_dict_str)
    js_dict_str = re.sub(r"'\s*}", r'"}', js_dict_str)
    js_dict_str = js_dict_str.replace("'", '"')
    js_dict_str = re.sub(r',\s*}', '}', js_dict_str)
    try:
        return json.loads(js_dict_str)
    except Exception as e:
        print(f"Error parsing JS dict {dict_name}: {e}", flush=True)
        d = {}
        for line in js_dict_str.split('\n'):
            line = line.strip()
            m = re.match(r'"([^"]+)"\s*:\s*"([^"]+)"', line)
            if m:
                d[m.group(1)] = m.group(2)
        return d

dict_spells = extract_js_dict(translate_data_content, 'DICT_SPELLS')
dict_classes = extract_js_dict(translate_data_content, 'DICT_CLASSES')
school_translations = extract_js_dict(translate_data_content, 'SCHOOL_TRANSLATIONS')

# Extract PT_DESCRIPTIONS from add_pt_descriptions.js
print(f"Extracting PT_DESCRIPTIONS from: {add_pt_desc_path}", flush=True)
with open(add_pt_desc_path, 'r', encoding='utf-8') as f:
    add_pt_desc_content = f.read()

pt_descriptions = {}
desc_match = re.search(r'const PT_DESCRIPTIONS = (\{.*?\});', add_pt_desc_content, re.DOTALL)
if desc_match:
    desc_block = desc_match.group(1)
    pairs = re.findall(r'"([^"]+)"\s*:\s*"(.*?)"\s*(?:,|\s*})', desc_block, re.DOTALL)
    for k, v in pairs:
        pt_descriptions[k] = v.replace('\\n', '\n').replace('\\"', '"')

print(f"Extracted {len(dict_spells)} spell names, {len(pt_descriptions)} manual descriptions.", flush=True)

# Translation Helpers
def translate_casting_time(v):
    if not v: return v
    v = re.sub(r'1 action', '1 ação', v, flags=re.IGNORECASE)
    v = re.sub(r'1 bonus action', '1 ação bônus', v, flags=re.IGNORECASE)
    v = re.sub(r'1 reaction', '1 reação', v, flags=re.IGNORECASE)
    v = re.sub(r'1 minute', '1 minuto', v, flags=re.IGNORECASE)
    v = re.sub(r'10 minutes', '10 minutos', v, flags=re.IGNORECASE)
    v = re.sub(r'1 hour', '1 hora', v, flags=re.IGNORECASE)
    v = re.sub(r'8 hours', '8 horas', v, flags=re.IGNORECASE)
    v = re.sub(r'12 hours', '12 horas', v, flags=re.IGNORECASE)
    v = re.sub(r'24 hours', '24 horas', v, flags=re.IGNORECASE)
    v = re.sub(r'Special', 'Especial', v, flags=re.IGNORECASE)
    return v

def translate_range(v):
    if not v: return v
    def feet_to_meters(m):
        ft = int(m.group(1))
        meters = round(ft * 0.3, 1)
        if meters == int(meters):
            meters = int(meters)
        return f"{meters} metros"
    
    def miles_to_km(m):
        mi = int(m.group(1))
        km = round(mi * 1.6, 1)
        if km == int(km):
            km = int(km)
        return f"{km} km"

    v = re.sub(r'Self \((\d+)-foot(.*?)\)', lambda m: f"Pessoal ({m.group(1)} pés{m.group(2).replace('-foot', ' pés').replace('radius', 'raio').replace('cone', 'cone').replace('line', 'linha')})", v, flags=re.IGNORECASE)
    v = re.sub(r'Self', 'Pessoal', v, flags=re.IGNORECASE)
    v = re.sub(r'Touch', 'Toque', v, flags=re.IGNORECASE)
    v = re.sub(r'Sight', 'Visão', v, flags=re.IGNORECASE)
    v = re.sub(r'Unlimited', 'Ilimitado', v, flags=re.IGNORECASE)
    v = re.sub(r'Special', 'Especial', v, flags=re.IGNORECASE)
    v = re.sub(r'(\d+) feet', feet_to_meters, v, flags=re.IGNORECASE)
    v = re.sub(r'(\d+) miles?', miles_to_km, v, flags=re.IGNORECASE)
    return v

def translate_duration(v):
    if not v: return v
    v = re.sub(r'Instantaneous', 'Instantânea', v, flags=re.IGNORECASE)
    v = re.sub(r'Until dispelled', 'Até ser dissipada', v, flags=re.IGNORECASE)
    v = re.sub(r'Concentration,?\s*', 'Concentração, ', v, flags=re.IGNORECASE)
    v = re.sub(r'up to (\d+) minutes?', lambda m: f"até {m.group(1)} minuto{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'up to (\d+) hours?', lambda m: f"até {m.group(1)} hora{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'up to (\d+) rounds?', lambda m: f"até {m.group(1)} turno{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'up to (\d+) days?', lambda m: f"até {m.group(1)} dia{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'Up to (\d+) minutes?', lambda m: f"Até {m.group(1)} minuto{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'Up to (\d+) hours?', lambda m: f"Até {m.group(1)} hora{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'Up to (\d+) rounds?', lambda m: f"Até {m.group(1)} turno{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'Up to (\d+) days?', lambda m: f"Até {m.group(1)} dia{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'(\d+) minutes?', lambda m: f"{m.group(1)} minuto{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'(\d+) hours?', lambda m: f"{m.group(1)} hora{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'(\d+) rounds?', lambda m: f"{m.group(1)} turno{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'(\d+) days?', lambda m: f"{m.group(1)} dia{'s' if int(m.group(1)) > 1 else ''}", v, flags=re.IGNORECASE)
    v = re.sub(r'Special', 'Especial', v, flags=re.IGNORECASE)
    return v

translator = GoogleTranslator(source='en', target='pt')

# Load existing pt file if it exists, to preserve any progress
existing_pt_spells = []
if os.path.exists(spells_pt_path):
    try:
        with open(spells_pt_path, 'r', encoding='utf-8') as f:
            existing_pt_spells = json.load(f)
    except Exception as e:
        print(f"Error loading existing spells_pt.json: {e}", flush=True)

existing_pt_map = {s['id']: s for s in existing_pt_spells}

spells_to_process = []
for idx, s in enumerate(spells_en):
    raw = s.get('raw_data', {})
    key = s.get('id') or raw.get('index')
    name_en = s.get('name_en') or raw.get('name')
    english_desc = s.get('description_en') or "\n".join(raw.get('desc', []))
    
    # Check if name is already translated
    base_name_pt = dict_spells.get(key)
    name_pt = existing_pt_map.get(key, {}).get('name_pt')
    
    if not name_pt or '(' not in name_pt:
        if base_name_pt:
            name_pt = f"{base_name_pt} ({name_en})"
        else:
            name_pt = None # needs translation

    # Check if description is already translated
    description_pt = pt_descriptions.get(key)
    if not description_pt:
        existing = existing_pt_map.get(key)
        # Check if existing desc is valid (longer than 5 and NOT english)
        if existing and existing.get('description') and existing.get('description') != english_desc and len(existing.get('description', '')) > 5:
            description_pt = existing.get('description')

    spells_to_process.append({
        "id": key,
        "name_en": name_en,
        "name_pt": name_pt,
        "english_desc": english_desc,
        "description_pt": description_pt,
        "raw": raw
    })

# First translate all missing names (since name translation is very quick)
print("Translating names...", flush=True)
for sp in spells_to_process:
    if not sp["name_pt"]:
        try:
            base_name = translator.translate(sp["name_en"])
            sp["name_pt"] = f"{base_name} ({sp['name_en']})"
            time.sleep(0.1)
        except Exception as e:
            print(f"Error translating name {sp['name_en']}: {e}", flush=True)
            sp["name_pt"] = f"{sp['name_en']} ({sp['name_en']})"

# Filter spells that need description translation
needs_translation = [s for s in spells_to_process if not s["description_pt"]]
print(f"Total spells needing description translation: {len(needs_translation)}", flush=True)

# Translate descriptions in batches of 10
batch_size = 10
for i in range(0, len(needs_translation), batch_size):
    batch = needs_translation[i : i + batch_size]
    print(f"Translating batch {i//batch_size + 1}/{len(needs_translation)//batch_size + 1} ({len(batch)} spells)...", flush=True)
    
    # Combine descriptions using separator
    combined_desc = "\n @@@ \n".join([sp["english_desc"] for sp in batch])
    
    try:
        translated_combined = translator.translate(combined_desc)
        # Split back
        translated_parts = translated_combined.split("@@@")
        
        # Strip and clean up
        translated_parts = [p.strip() for p in translated_parts]
        
        if len(translated_parts) == len(batch):
            for sp, trans in zip(batch, translated_parts):
                sp["description_pt"] = trans
            print(f"Batch {i//batch_size + 1} translated successfully.", flush=True)
        else:
            print(f"Warning: split count mismatch ({len(translated_parts)} parts vs {len(batch)} spells). Retrying individually...", flush=True)
            for sp in batch:
                try:
                    sp["description_pt"] = translator.translate(sp["english_desc"])
                    time.sleep(0.5)
                except Exception as e:
                    print(f"Individual translate error for {sp['name_en']}: {e}", flush=True)
                    sp["description_pt"] = sp["english_desc"]
        
    except Exception as e:
        print(f"Batch translate error: {e}. Retrying batch individually...", flush=True)
        for sp in batch:
            try:
                sp["description_pt"] = translator.translate(sp["english_desc"])
                time.sleep(0.5)
            except Exception as e:
                print(f"Individual translate error for {sp['name_en']}: {e}", flush=True)
                sp["description_pt"] = sp["english_desc"]

    # Save progress after each batch
    final_spells = []
    for sp in spells_to_process:
        raw = sp["raw"]
        school = school_translations.get(raw.get('school', {}).get('index'), raw.get('school', {}).get('name', 'Geral'))
        classes = [dict_classes.get(c.get('index'), c.get('name')) for c in raw.get('classes', [])]
        casting_time = translate_casting_time(raw.get('casting_time'))
        range_val = translate_range(raw.get('range'))
        duration = translate_duration(raw.get('duration'))
        ritual = raw.get('ritual', False)
        concentration = raw.get('concentration', False)
        level = raw.get('level', 0)

        final_spells.append({
            "id": sp["id"],
            "name_pt": sp["name_pt"],
            "name_en": sp["name_en"],
            "level": level,
            "school": school,
            "casting_time": casting_time,
            "range": range_val,
            "duration": duration,
            "classes": classes,
            "description": sp["description_pt"] or sp["english_desc"],
            "ritual": ritual,
            "concentration": concentration
        })
        
    with open(spells_pt_path, 'w', encoding='utf-8') as f:
        json.dump(final_spells, f, ensure_ascii=False, indent=2)
        
    time.sleep(1.0) # Respect rate limits

print("🎉 ALL SPELLS TRANSLATED SUCCESSFULLY AND SAVED!", flush=True)
