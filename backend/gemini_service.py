import os
import json
import base64
import requests
from typing import Dict, Any, List, Optional, Tuple
from dotenv import load_dotenv

load_dotenv()

class GeminiMultimodalService:
    """
    Google Gemini Multimodal AI Service for Avian Species Identification.
    Supports:
    1. Bird Image Identification (Vision)
    2. Bird Voice / Audio Identification (Bioacoustics)
    Enforces strict bird vs non-bird validation and automatic multi-key failover.
    """

    SUPPORTED_MODELS = [
        "gemini-3.5-flash",
        "gemini-flash-lite-latest",
        "gemini-3.5-flash-lite",
        "gemini-3.1-flash-lite",
        "gemini-3.8-flash",
        "gemini-3.7-flash",
        "gemini-2.5-flash",
        "gemini-flash-latest"
    ]

    @staticmethod
    def _clean_json_response(raw_text: str) -> str:
        """Strips markdown code blocks from model JSON output."""
        text = raw_text.strip()
        if text.startswith("```json"):
            text = text[7:]
        elif text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
        return text.strip()

    @staticmethod
    def _get_api_keys(primary_api_key: str) -> List[str]:
        """Collects primary and fallback API keys in priority order without duplicates."""
        candidates = [
            primary_api_key or "",
            os.environ.get("GEMINI_API_KEY", ""),
            os.environ.get("GEMINI_API_KEY_FALLBACK", ""),
            os.environ.get("GEMINI_API_KEY_2", "")
        ]
        keys: List[str] = []
        for raw in candidates:
            for part in raw.split(","):
                k = part.strip()
                if k and k not in keys:
                    keys.append(k)
        return keys

    def _call_gemini_with_failover(
        self,
        payload: Dict[str, Any],
        primary_api_key: str,
        context_label: str = "Vision"
    ) -> Tuple[bool, Dict[str, Any]]:
        """
        Executes Gemini API request across supported models and automatically switches
        to fallback API keys if the primary key exceeds its quota or returns key errors.
        """
        api_keys = self._get_api_keys(primary_api_key)
        if not api_keys:
            return False, {"error": "No API key provided."}

        last_error = ""
        for key_idx, current_key in enumerate(api_keys):
            for model_name in self.SUPPORTED_MODELS:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={current_key}"
                headers = {"Content-Type": "application/json"}
                try:
                    res = requests.post(url, headers=headers, json=payload, timeout=35)
                    if res.status_code == 200:
                        try:
                            data = res.json()
                            raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
                            cleaned = self._clean_json_response(raw_text)
                            parsed = json.loads(cleaned)
                            return True, parsed
                        except Exception as parse_err:
                            last_error = f"Failed to parse Gemini {context_label} response: {parse_err}"
                            continue
                    elif res.status_code in (400, 401, 403):
                        err_json = res.json() if "application/json" in res.headers.get("Content-Type", "") else {}
                        msg = err_json.get("error", {}).get("message", res.text)
                        last_error = msg
                        if "API_KEY_INVALID" in msg or "API key not valid" in msg or res.status_code in (401, 403):
                            print(f"Gemini key #{key_idx + 1} error ({res.status_code}), trying next key if available.")
                            break
                    elif res.status_code == 429:
                        err_json = res.json() if "application/json" in res.headers.get("Content-Type", "") else {}
                        msg = err_json.get("error", {}).get("message", res.text)
                        last_error = f"HTTP 429: {msg[:150]}"
                        print(f"Gemini key #{key_idx + 1} limit exceeded on {model_name} (429), trying fallback...")
                        continue
                    else:
                        last_error = f"HTTP {res.status_code}: {res.text[:120]}"
                except Exception as e:
                    last_error = str(e)
                    continue

        return False, {"error": f"Gemini {context_label} API request failed: {last_error or 'Network error'}"}

    def identify_image(self, image_path: str, api_key: str) -> Tuple[bool, Dict[str, Any]]:
        """
        Analyzes bird photograph using Google Gemini Vision.
        Returns: (success: bool, result_or_error_dict)
        """
        if not self._get_api_keys(api_key):
            return False, {"error": "No API key provided."}

        ext = os.path.splitext(image_path)[1].lower()
        mime_type = "image/jpeg"
        if ext == ".png":
            mime_type = "image/png"
        elif ext == ".webp":
            mime_type = "image/webp"

        try:
            with open(image_path, "rb") as f:
                b64_data = base64.b64encode(f.read()).decode("utf-8")
        except Exception as e:
            return False, {"error": f"Failed to read image file: {e}"}

        prompt = (
            "You are a world-class ornithologist and global avian taxonomist possessing comprehensive expertise across all 10,000+ avian species worldwide.\n"
            "Analyze this uploaded bird photograph with rigorous scientific precision:\n\n"
            "CRITICAL MANDATE — UNIVERSAL GLOBAL COVERAGE (NOT LIMITED TO 6-8 CATEGORIES):\n"
            "- You are NOT restricted to any small subset, region, or narrow category of birds.\n"
            "- You can and MUST identify ANY bird species from across the entire globe: whether it is a songbird, passerine, raptor, owl, parrot, waterfowl, seabird, wader, gamebird, hummingbird, toucan, penguin, ratite, or exotic species from Asia, Africa, the Americas, Europe, Australia, Oceania, or Antarctica.\n"
            "- Identify the EXACT biological species (common name and scientific name binomial) with maximum taxonomic precision.\n\n"
            "STEP 1: STRICT BIRD VALIDATION & MULTI-SPECIES DETECTION\n"
            "- Set is_bird to true ONLY if the image depicts a real bird (wild, captive, perched, or in flight).\n"
            "- If the image depicts a human/portrait, dog, cat, car, vehicle, phone, building, furniture, landscape without birds, "
            "or ANY non-bird object, you MUST set is_bird to false and describe the non-bird subject in 'detected_object' (e.g. 'sports car', 'person portrait', 'golden retriever').\n\n"
            "- MULTI-BIRD & MULTI-SPECIES RULES (CRITICAL REQUIREMENT):\n"
            "  * Count the number of birds visible in the image and populate 'bird_count'.\n"
            "  * List every distinct bird species recognized in the image in 'detected_species_list' (e.g. ['Indian Peafowl'] or ['House Crow', 'Rock Pigeon']).\n"
            "  * RULE 1 - MULTIPLE BIRDS OF SAME SPECIES/CATEGORY:\n"
            "    If there are multiple birds in the image belonging to the SAME species or category (for example, a pair of peafowls, a flock of flamingos, or multiple sparrows of the same kind):\n"
            "    - Set 'has_multiple_different_species' to false.\n"
            "    - Return ONLY ONE single species name and biological profile in 'basic_identification' representing this bird category.\n"
            "  * RULE 2 - DIFFERENT BIRDS IN ONE IMAGE:\n"
            "    If the image contains TWO OR MORE DIFFERENT bird species (for example, a crow and a pigeon together, an eagle and a duck, or any mixed-species group):\n"
            "    - YOU MUST SET 'has_multiple_different_species' to true!\n"
            "    - List all distinct detected bird species in 'detected_species_list' (e.g. ['House Crow', 'Rock Pigeon']).\n"
            "    - Set 'rejection_reason' to 'Multiple different bird species detected in a single image'.\n\n"
            "STEP 2: COMPREHENSIVE SPECIES BIOLOGICAL PROFILE\n"
            "If is_bird is true and has_multiple_different_species is false, identify the species accurately and generate an authentic, species-specific biological profile conforming strictly to eBird, Cornell Lab of Ornithology, and IUCN Red List standards.\n\n"
            "Taxonomy Requirements:\n"
            "- Genus: Specific taxonomic genus (e.g. 'Pavo', 'Eudynamys', 'Passer').\n"
            "- Family: Valid taxonomic family (e.g. 'Phasianidae', 'Cuculidae', 'Passeridae').\n"
            "- Order: Valid taxonomic order (e.g. 'Galliformes', 'Cuculiformes', 'Passeriformes').\n"
            "- Conservation Status: Official IUCN Red List rating with standard code (e.g. 'Least Concern (LC)', 'Vulnerable (VU)', 'Endangered (EN)', 'Critically Endangered (CR)').\n"
            "- Do NOT duplicate scientific name under species.\n\n"
            "Physical Characteristics Requirements:\n"
            "- Appearance: Detailed plumage structure, posture, and sexual dimorphism (clear differences between male and female).\n"
            "- Colour Features: Diagnostic feather markings, eye color, bill color, facial patterns, and crest details.\n"
            "- Size Morphometrics: Verified adult body length, wingspan, and body mass with units (e.g., cm, g, kg). If reliable data is not documented, state 'Information unavailable'.\n"
            "- Living Period (Lifespan & Longevity): Scientifically predicted average lifespan in the wild and maximum recorded longevity in years (e.g., 'Average lifespan: 8–12 years in the wild; Maximum recorded lifespan: up to 23 years in protected captivity').\n\n"
            "Habitat, Diet & Behaviour Requirements:\n"
            "- Habitat & Distribution: Actual natural habitat, resident/migratory distribution in the Indian Subcontinent and globally, and native environments.\n"
            "- Feeding Habits: Explicit primary diet category (e.g., 'Omnivorous', 'Frugivorous', 'Insectivorous', 'Carnivorous', 'Granivorous', 'Piscivorous'), actual preferred food items, feeding strategy, and hunting habits.\n"
            "- Behaviour & Lifestyle: Diurnal/nocturnal cycle, roosting habits, flocking/solitary social structure, authentic nesting architecture (or brood parasitism when applicable, e.g. for cuckoos), and breeding courtship.\n\n"
            "Ecological Novelty Requirements:\n"
            "- Species-specific unique biological adaptations, ecological niche (e.g. seed dispersal, pollination, apex scavenging, pest control), and lesser-known authenticated scientific facts.\n"
            "- Sources: Cite authoritative references ['IUCN Red List of Threatened Species', 'eBird / Cornell Lab of Ornithology', 'Birds of the World'].\n\n"
            "OUTPUT FORMAT: Valid JSON ONLY adhering strictly to this schema:\n"
            "{\n"
            '  "is_bird": true,\n'
            '  "detected_object": null,\n'
            '  "bird_count": 1,\n'
            '  "has_multiple_different_species": false,\n'
            '  "detected_species_list": ["Indian Peafowl"],\n'
            '  "rejection_reason": null,\n'
            '  "basic_identification": {\n'
            '    "common_name": "Indian Peafowl",\n'
            '    "scientific_name": "Pavo cristatus",\n'
            '    "genus": "Pavo",\n'
            '    "family": "Phasianidae",\n'
            '    "order": "Galliformes",\n'
            '    "confidence": 0.99,\n'
            '    "confidence_percentage": "99.0%",\n'
            '    "conservation_status": "Least Concern (LC)"\n'
            '  },\n'
            '  "physical_characteristics": {\n'
            '    "appearance": "...",\n'
            '    "colour_features": "...",\n'
            '    "size_characteristics": "...",\n'
            '    "lifespan_longevity": "Average lifespan: 8–12 years in the wild; Maximum recorded lifespan: up to 23 years in captivity."\n'
            '  },\n'
            '  "habitat_distribution": {\n'
            '    "natural_habitat": "...",\n'
            '    "geographic_distribution": "...",\n'
            '    "common_environments": "..."\n'
            '  },\n'
            '  "feeding_habits": {\n'
            '    "primary_diet": "...",\n'
            '    "what_it_eats": "...",\n'
            '    "feeding_behaviour": "...",\n'
            '    "hunting_habits": "..."\n'
            '  },\n'
            '  "behaviour_lifestyle": {\n'
            '    "general_behaviour": "...",\n'
            '    "social_behaviour": "...",\n'
            '    "nesting_habits": "...",\n'
            '    "breeding_behaviour": "..."\n'
            '  },\n'
            '  "interesting_information": {\n'
            '    "unique_characteristics": "...",\n'
            '    "special_adaptations": "...",\n'
            '    "ecological_importance": "...",\n'
            '    "rare_facts": "..."\n'
            '  },\n'
            '  "sources": [\n'
            '    "IUCN Red List of Threatened Species",\n'
            '    "eBird / Cornell Lab of Ornithology",\n'
            '    "Birds of the World"\n'
            '  ],\n'
            '  "description": "...",\n'
            '  "top_predictions": [\n'
            '    {"common_name": "Indian Peafowl", "scientific_name": "Pavo cristatus", "confidence": 0.99}\n'
            '  ]\n'
            "}"
        )

        payload = {
            "contents": [{
                "parts": [
                    {"text": prompt},
                    {"inline_data": {"mime_type": mime_type, "data": b64_data}}
                ]
            }],
            "generationConfig": {
                "response_mime_type": "application/json"
            }
        }

        return self._call_gemini_with_failover(payload, api_key, context_label="Vision")

    def identify_audio(self, audio_path: str, api_key: str, original_filename: str = "") -> Tuple[bool, Dict[str, Any]]:
        """
        Analyzes bird vocalization / voice recording using Google Gemini Audio Understanding.
        Returns: (success: bool, result_or_error_dict)
        """
        if not self._get_api_keys(api_key):
            return False, {"error": "No API key provided."}

        ext = os.path.splitext(audio_path)[1].lower()
        mime_type = "audio/wav"
        if ext in (".mp3", ".mpeg"):
            mime_type = "audio/mp3"
        elif ext == ".flac":
            mime_type = "audio/flac"
        elif ext == ".ogg":
            mime_type = "audio/ogg"
        elif ext == ".m4a":
            mime_type = "audio/m4a"

        try:
            with open(audio_path, "rb") as f:
                b64_data = base64.b64encode(f.read()).decode("utf-8")
        except Exception as e:
            return False, {"error": f"Failed to read audio file: {e}"}

        metadata_hint = f"\n[FILE CONTEXT / RECORDING METADATA]: '{original_filename}'\n" if original_filename else ""

        prompt = (
            "You are an expert avian bioacoustician, ornithologist, and sound classifier specializing in bird songs, calls, chirps, and bioacoustics.\n"
            f"{metadata_hint}"
            "Listen to and analyze this uploaded audio recording with rigorous scientific precision:\n\n"
            "STEP 1: BIOACOUSTIC VALIDATION & BROAD AVIAN SOUND RECOGNITION\n"
            "- Determine if this audio contains bird vocalizations, calls, chirps, screams, trills, whistles, squawks, or songs.\n"
            "CRITICAL NOTE ON AVIAN SOUND DIVERSITY:\n"
            "  * Peafowls / Peacocks (Pavo cristatus) produce loud, horn-like, wailing trumpet calls ('may-awe!', 'kee-ow!', 'ka-an!') with strong vowel-like harmonics. DO NOT mistake authentic peacock / peafowl calls for human speech or screaming!\n"
            "  * Crows and Corvids produce harsh raspy caws.\n"
            "  * Owls produce low-frequency hoots, snorts, and shrieks.\n"
            "  * Parrots and Parakeets produce loud shrieking and chatter.\n"
            "  * Raptors (Eagles, Kites, Hawks) produce piercing high-frequency whistles and screams.\n"
            "  * Songbirds (Koel, Sunbirds, Sparrows, Bulbuls) produce melodic whistles, trills, and chirps.\n"
            "- If ANY bird vocalization or avian call is audible (even with background wind, traffic, water, or ambient noise), YOU MUST SET is_bird_sound: true and proceed to identify the species in Step 2.\n"
            "- ONLY set is_bird_sound: false if the audio is 100% EXCLUSIVELY non-bird: e.g. human beings having an ordinary spoken language conversation with clear words, indoor television/radio, pure motor engine noise with no birds, or total silence.\n\n"
            "STEP 2: SPECIES VOCALIZATION IDENTIFICATION & COMPLETE BIOLOGICAL PROFILE\n"
            "If is_bird_sound is true, identify the bird species from its song pattern, chirp frequency, pitch modulation, and harmonic cadence.\n"
            "Generate a complete, scientifically authenticated species profile conforming strictly to eBird, Cornell Lab of Ornithology, and IUCN Red List standards.\n\n"
            "Taxonomy Requirements:\n"
            "- Genus: Specific taxonomic genus (e.g. 'Eudynamys', 'Pavo', 'Passer').\n"
            "- Family: Valid taxonomic family (e.g. 'Cuculidae', 'Phasianidae', 'Passeridae').\n"
            "- Order: Valid taxonomic order (e.g. 'Cuculiformes', 'Galliformes', 'Passeriformes').\n"
            "- Conservation Status: Official IUCN Red List rating with standard code (e.g. 'Least Concern (LC)', 'Vulnerable (VU)', 'Endangered (EN)').\n"
            "- Do NOT duplicate scientific name under species.\n\n"
            "Physical Characteristics Requirements:\n"
            "- Appearance: Detailed plumage structure, sexual dimorphism (e.g. male glossy black vs female spotted brown for Asian Koel).\n"
            "- Colour Features: Diagnostic color patterns, eye color, bill color, and wing plumage.\n"
            "- Size Morphometrics: Verified adult body length, wingspan, and weight measurements with units (e.g., cm, g, kg). If unavailable, use 'Information unavailable'.\n"
            "- Living Period (Lifespan & Longevity): Scientifically predicted average lifespan in the wild and maximum recorded longevity in years (e.g., 'Average lifespan: 6–9 years in the wild; Maximum recorded lifespan: up to 14–16 years in captivity').\n\n"
            "Habitat, Diet & Behaviour Requirements:\n"
            "- Habitat & Distribution: Actual natural habitat, resident/migratory distribution in the Indian Subcontinent, and common native environments.\n"
            "- Feeding Habits: Explicit primary diet category (e.g., 'Frugivorous', 'Insectivorous', 'Omnivorous'), preferred food items, feeding strategy, and hunting habits.\n"
            "- Behaviour & Lifestyle: Acoustic calls, diurnal habits, social structure, authentic nesting patterns (explicitly detail brood parasitism if applicable), and breeding season.\n\n"
            "Ecological Novelty Requirements:\n"
            "- Unique characteristics, acoustic or anatomical adaptations, ecological importance (seed dispersal, insect regulation), and authenticated lesser-known facts.\n"
            "- Sources: Cite authoritative references ['IUCN Red List of Threatened Species', 'eBird / Cornell Lab of Ornithology', 'Birds of the World'].\n\n"
            "OUTPUT FORMAT: Valid JSON ONLY adhering strictly to this schema:\n"
            "{\n"
            '  "is_bird_sound": true,\n'
            '  "detected_sound": null,\n'
            '  "basic_identification": {\n'
            '    "common_name": "Asian Koel",\n'
            '    "scientific_name": "Eudynamys scolopaceus",\n'
            '    "genus": "Eudynamys",\n'
            '    "family": "Cuculidae",\n'
            '    "order": "Cuculiformes",\n'
            '    "confidence": 0.95,\n'
            '    "confidence_percentage": "95.0%",\n'
            '    "conservation_status": "Least Concern (LC)"\n'
            '  },\n'
            '  "physical_characteristics": {\n'
            '    "appearance": "...",\n'
            '    "colour_features": "...",\n'
            '    "size_characteristics": "...",\n'
            '    "lifespan_longevity": "Average lifespan: 8–12 years in the wild; Maximum recorded lifespan: up to 23 years in captivity."\n'
            '  },\n'
            '  "habitat_distribution": {\n'
            '    "natural_habitat": "...",\n'
            '    "geographic_distribution": "...",\n'
            '    "common_environments": "..."\n'
            '  },\n'
            '  "feeding_habits": {\n'
            '    "primary_diet": "...",\n'
            '    "what_it_eats": "...",\n'
            '    "feeding_behaviour": "...",\n'
            '    "hunting_habits": "..."\n'
            '  },\n'
            '  "behaviour_lifestyle": {\n'
            '    "general_behaviour": "...",\n'
            '    "social_behaviour": "...",\n'
            '    "nesting_habits": "...",\n'
            '    "breeding_behaviour": "..."\n'
            '  },\n'
            '  "interesting_information": {\n'
            '    "unique_characteristics": "...",\n'
            '    "special_adaptations": "...",\n'
            '    "ecological_importance": "...",\n'
            '    "rare_facts": "..."\n'
            '  },\n'
            '  "sources": [\n'
            '    "IUCN Red List of Threatened Species",\n'
            '    "eBird / Cornell Lab of Ornithology",\n'
            '    "Birds of the World"\n'
            '  ],\n'
            '  "description": "...",\n'
            '  "top_predictions": [\n'
            '    {"common_name": "Asian Koel", "scientific_name": "Eudynamys scolopaceus", "confidence": 0.95}\n'
            '  ]\n'
            "}"
        )

        payload = {
            "contents": [{
                "parts": [
                    {"text": prompt},
                    {"inline_data": {"mime_type": mime_type, "data": b64_data}}
                ]
            }],
            "generationConfig": {
                "response_mime_type": "application/json"
            }
        }

        return self._call_gemini_with_failover(payload, api_key, context_label="Audio")

