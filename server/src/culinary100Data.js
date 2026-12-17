/**
 * 100 Recipes in 100 Days: International Restaurant Chef Mastery Curriculum
 * Curated from Escoffier Classical Foundations, Michelin Signatures, and Global Fine Dining Pillars.
 */

export const CULINARY_PHASES = [
  {
    phase_number: 1,
    title: 'Phase 1: French Classical Foundations & Escoffier Mother Sauces',
    focus: 'Master knife cuts, clear stocks, the five Escoffier mother sauces, emulsions, and classic French braising.',
    duration_weeks: 2,
    rationale: 'French culinary grammar underlies Western restaurant kitchens—mastering roux, reductions, and emulsions unlocks hundreds of daughter sauces.'
  },
  {
    phase_number: 2,
    title: 'Phase 2: Italian Regional Purity, Handmade Pasta & Risotto',
    focus: 'Build pasta lamination muscle memory, starch-emulsion sauces, saffron risotto mantecatura, and Neapolitan fermentation.',
    duration_weeks: 2,
    rationale: 'Italian fine dining teaches restraint, ingredient grading, and exact thermal timing without heavy masking.'
  },
  {
    phase_number: 3,
    title: 'Phase 3: Japanese Precision, Dashi, Sushi & Umami Craft',
    focus: 'Extract crystal-clear kombu-katsuobushi dashi, season Edomae shari rice, master tempura batter physics, and balance umami.',
    duration_weeks: 2,
    rationale: 'Japanese washoku sharpens knife geometry, moisture control, and respect for seasonal produce.'
  },
  {
    phase_number: 4,
    title: 'Phase 4: Indian Spice Architecture, Tandoor & Dum Gastronomy',
    focus: 'Toast whole masalas, execute aromatic tadka tempering, seal Hyderabadi dum pots, and balance tangy coastal curries.',
    duration_weeks: 2,
    rationale: 'Indian restaurant craft teaches layered spice sequencing, smoke infusion, and yogurt/cashew gravy emulsions.'
  },
  {
    phase_number: 5,
    title: 'Phase 5: Spanish, Mexican, Peruvian & Middle Eastern Classics',
    focus: 'Develop paella socarrat, rehydrate heirloom chilis for mole, cure seafood in leche de tigre, and roast over open aromatics.',
    duration_weeks: 3,
    rationale: 'Explores global acid-smoke-spice profiles from Madrid and Oaxaca to Lima and the Levant.'
  },
  {
    phase_number: 6,
    title: 'Phase 6: Asian Wok Mastery, Michelin Signatures & Patisserie Capstones',
    focus: 'Command Thai flavor balance, Cantonese/Sichuan wok hei, Wellington pastry wrapping, laminated doughs, and Michelin tasting plating.',
    duration_weeks: 4,
    rationale: 'Integrates high-heat wok execution, precise pastry chemistry, and multi-course fine-dining service discipline.'
  }
];

export const CULINARY_WEEKS = [
  { week_number: 1, phase_number: 1, title: 'Week 1: Knife Skills, Mother Sauces & French Bistro Classics', target_milestone: 'Execute all 5 Escoffier mother sauces and classic bistro egg & poultry benchmarks.', advice: 'Set up full mise en place before lighting a burner—order in the station creates precision on the plate.' },
  { week_number: 2, phase_number: 1, title: 'Week 2: Classical Braises, Bisques & French Pantry', target_milestone: 'Master wine reductions, crustacean stock extraction, and pâte brisée pastry.', advice: 'Patience during fond browning and stock skimming builds restaurant-grade depth.' },
  { week_number: 3, phase_number: 2, title: 'Week 3: Northern & Roman Pasta and Saffron Risotto', target_milestone: 'Achieve glossy cheese-starch emulsions without scrambling or seizing.', advice: 'Reserve starchy pasta water like liquid gold—emulsion happens off direct high heat.' },
  { week_number: 4, phase_number: 2, title: 'Week 4: Italian Artisanal Doughs, Braises & Antipasti', target_milestone: 'Laminate lasagna sheets, knead pillowy gnocchi, and balance Neapolitan hydration.', advice: 'Taste for salt and acidity at every stage rather than only at plating.' },
  { week_number: 5, phase_number: 3, title: 'Week 5: Dashi, Edomae Sushi & Tonkotsu Extraction', target_milestone: 'Steep crystal dashi at 60°C and season warm sushi rice with akazu/rice vinegar.', advice: 'Never boil kombu—gentle extraction preserves clean oceanic umami without bitterness.' },
  { week_number: 6, phase_number: 3, title: 'Week 6: Yakitori, Tempura & Washoku Comfort Classics', target_milestone: 'Maintain ice-cold tempura batter and crisp gyoza lace skirts.', advice: 'Listen to the oil sizzle—temperature control is 90% of crisp frying.' },
  { week_number: 7, phase_number: 4, title: 'Week 7: Tandoor Char, Makhani Velvet & Dum Biryani', target_milestone: 'Balance smoky tandoor char with velvety tomato-fenugreek emulsions and sealed dum rice.', advice: 'Bloom whole spices gently in ghee before adding aromatics to unlock fat-soluble flavor.' },
  { week_number: 8, phase_number: 4, title: 'Week 8: Regional Curries, Fermented Dosa & Indian Patisserie', target_milestone: 'Manage dosa batter fermentation and vibrant blanched spinach color.', advice: 'Shock blanched greens in ice water immediately to lock in emerald restaurant presentation.' },
  { week_number: 9, phase_number: 5, title: 'Week 9: Spanish Paella, Tapas & Emulsions', target_milestone: 'Develop crispy paella socarrat and emulsify cod gelatin in Bacalao al Pil Pil.', advice: 'Once paella stock is added, never stir the rice—let the pan crust naturally.' },
  { week_number: 10, phase_number: 5, title: 'Week 10: Heirloom Mexican Moles, Braises & Aguachile', target_milestone: 'Toast dried chilis without scorching and balance bitter chocolate in Mole Poblano.', advice: 'Toast dried chilis for 10–15 seconds per side until fragrant; burnt chilis turn bitter.' },
  { week_number: 11, phase_number: 5, title: 'Week 11: Peruvian Nikkei & Levantine Fire Roasting', target_milestone: 'Brighten seafood with tiger’s milk and layer smoky Middle Eastern tahini & spices.', advice: 'Serve acid-cured ceviche within minutes of tossing so the fish stays tender.' },
  { week_number: 12, phase_number: 6, title: 'Week 12: Thai Five-Taste Harmony & Aromatic Curries', target_milestone: 'Pound fresh curry pastes and crack coconut cream before simmering.', advice: 'Adjust sweet, sour, salty, and heat at the very end off the flame.' },
  { week_number: 13, phase_number: 6, title: 'Week 13: Vietnamese Broth, Cantonese Roast, Sichuan & Korean Craft', target_milestone: 'Simmer crystal 24h pho aromatics and command fierce wok hei.', advice: 'Prep every sauce bowl in advance—wok cooking finishes in under 3 minutes.' },
  { week_number: 14, phase_number: 6, title: 'Week 14: Michelin Signatures & French Patisserie Mastery', target_milestone: 'Bake crisp-puffed Beef Wellington, Grand Marnier Soufflé, and laminated croissants.', advice: 'Chill laminated dough whenever butter softens—cold layers create honeycomb lift.' },
  { week_number: 15, phase_number: 6, title: 'Week 15: Grand Chef Capstone & 3-Course Tasting Service', target_milestone: 'Execute classic Tiramisu & Crème Brûlée plus a synchronized 3-course Michelin tasting menu.', advice: 'Plate on warm dishes for savory courses and chilled plates for desserts—service timing defines a chef.' }
];

// 100 exact recipes: [title, originTag, techniqueFocus, mins, isKeystone]
const RAW_100_RECIPES = [
  // Week 1 (Days 1-7) - French Mother Sauces & Bistro
  ['Day 1: Escoffier Béchamel & Classic Croque Monsieur', 'France · Escoffier', 'White roux hydration, nutmeg infusion, and Mornay gratinée', 45, 1],
  ['Day 2: Chicken Velouté & Suprême Sauce', 'France · Escoffier', 'Blond roux, clear poultry stock reduction, and cream liaison', 50, 0],
  ['Day 3: Sauce Espagnole & Classic Demi-Glace', 'France · Escoffier', 'Roasted veal/beef bones, mirepoix pincé, and brown roux reduction', 75, 1],
  ['Day 4: Escoffier Sauce Tomate & Provençal Ratatouille', 'France · Provence', 'Concassé tomatoes, garlic confit, and layered vegetable roasting', 55, 0],
  ['Day 5: Warm Hollandaise Emulsion & Eggs Benedict', 'France · Escoffier', 'Bain-marie egg yolk emulsion with clarified butter and champagne vinegar', 40, 1],
  ['Day 6: Classic French Omelette with Fines Herbes', 'France · Bistro', 'Small-curd soft scramble agitation and seamless tri-fold roll', 25, 0],
  ['Day 7: Steak Frites with Sauce Béarnaise', 'France · Parisian Bistro', 'Cast-iron crust searing, basting with thyme butter, and tarragon reduction', 60, 1],

  // Week 2 (Days 8-14) - French Classics
  ['Day 8: Coq au Vin de Bourgogne', 'France · Burgundy', 'Marinated poultry braise with lardons, pearl onions, and Burgundy glaze', 75, 1],
  ['Day 9: Beef Bourguignon', 'France · Burgundy', 'Low-and-slow collagen breakdown in red wine and aromatic bouquet garni', 90, 0],
  ['Day 10: Marseille Bouillabaisse with Saffron Rouille', 'France · Marseille', 'Shellfish fume extraction, saffron steep, and garlic-chili rouille emulsion', 75, 1],
  ['Day 11: Confit de Canard (Crispy Duck Confit)', 'France · Gascony', 'Salt-herb curing, slow fat poaching, and crisp rendered skin finishing', 80, 0],
  ['Day 12: Flambéed Lobster Bisque', 'France · Haute Cuisine', 'Shell roasting, cognac flambé, rice-thickened velouté pass through chinois', 70, 1],
  ['Day 13: Quiche Lorraine in Homemade Pâte Brisée', 'France · Lorraine', 'Cold-butter shortcrust blind baking and silky savory custard set', 65, 0],
  ['Day 14: Composed Salade Niçoise', 'France · Côte d’Azur', 'Precision blanching, soft-jammy eggs, and Dijon-shallot vinaigrette', 35, 0],

  // Week 3 (Days 15-21) - Italian Risotto & Pasta
  ['Day 15: Risotto alla Milanese with Saffron & Parmigiano', 'Italy · Milan', 'Toasting Carnaroli rice, gradual warm stock laddering, and cold-butter mantecatura', 45, 1],
  ['Day 16: Roman Cacio e Pepe', 'Italy · Rome', 'Toasting Tellicherry pepper and creating a creamy Pecorino-starch emulsion', 30, 0],
  ['Day 17: Authentic Spaghetti alla Carbonara', 'Italy · Rome', 'Crisping guanciale and tempering egg-Pecorino paste gently off the heat', 30, 1],
  ['Day 18: Handmade Tagliatelle al Ragù Bolognese', 'Italy · Bologna', '00-flour egg pasta lamination and 3-hour milk-wine meat ragù', 85, 1],
  ['Day 19: Osso Buco alla Milanese with Gremolata', 'Italy · Milan', 'Braised cross-cut veal shanks finished with bright lemon-parsley-garlic gremolata', 85, 0],
  ['Day 20: Pillow-Soft Potato Gnocchi with Sage Brown Butter', 'Italy · Northern Italy', 'Riced baked potatoes, minimal flour kneading, and noisette butter', 55, 0],
  ['Day 21: Carpaccio di Manzo with Cipriani Dressing', 'Italy · Venice', 'Paper-thin beef tenderloin slicing, lemon-olive oil balance, and wild arugula', 30, 1],

  // Week 4 (Days 22-28) - Italian Fine Dining & Doughs
  ['Day 22: Saltimbocca alla Romana', 'Italy · Rome', 'Thin cutlets pinned with prosciutto and sage, deglazed with white wine', 35, 0],
  ['Day 23: Sicilian Saffron Arancini al Ragù', 'Italy · Sicily', 'Chilled risotto shaping, mozzarella core, and crisp golden breadcrumb fry', 60, 1],
  ['Day 24: Lasagna alla Bolognese with Fresh Spinach Pasta', 'Italy · Emilia-Romagna', 'Thin-rolled pasta layering with ragù, béchamel, and Parmigiano crust', 80, 0],
  ['Day 25: Neapolitan Pizza Margherita (High-Hydration Dough)', 'Italy · Naples', 'Cold fermentation dough stretching, crushed San Marzano, and blistering bake', 65, 1],
  ['Day 26: Bruschetta al Pomodoro & Whipped Stracciatella', 'Italy · Tuscany', 'Charred sourdough garlic rub, macerated heirloom tomatoes, and basil oil', 25, 0],
  ['Day 27: Fritto Misto di Mare with Lemon Aioli', 'Italy · Amalfi Coast', 'Light semolina-rice flour dusting and flash-frying calamari & prawns', 40, 0],
  ['Day 28: Classic Minestrone alla Genovese with Fresh Pesto', 'Italy · Liguria', 'Brunoise vegetable sweat, borlotti beans, and mortar-pounded basil pesto', 50, 1],

  // Week 5 (Days 29-35) - Japanese Foundations
  ['Day 29: Ichiban Dashi & Artisanal Miso Soup', 'Japan · Kyoto', '60°C kombu steeping, katsuobushi bloom, and unboiled red-white miso whisking', 30, 1],
  ['Day 30: Edomae Nigiri Sushi & Seasoned Shari Rice', 'Japan · Tokyo', 'Sashimi-grade fish slicing (hirazukuri) and body-temperature vinegar rice shaping', 60, 1],
  ['Day 31: Traditional Tonkotsu Ramen & Ajitsuke Tamago', 'Japan · Fukuoka', 'Rich emulsified pork-bone tare broth, chashu belly, and soy-marinated jammy egg', 90, 1],
  ['Day 32: Miso-Glazed Black Cod (Nobu Saikyo-Yaki)', 'Japan · Modern Fine Dining', '72-hour sweet white miso, mirin, and sake curing caramelized under high broiler', 45, 0],
  ['Day 33: Crispy Ebi & Yasai Tempura with Tentsuyu', 'Japan · Tokyo', 'Ice-water gluten-free-feel batter and chopsticks aeration at 180°C', 45, 0],
  ['Day 34: Charcoal Chicken Yakitori (Negima & Tsukune)', 'Japan · Izakaya', 'Skewered thigh and scallion grilling brushed repeatedly with reduced tare glaze', 50, 1],
  ['Day 35: Silky Chawanmushi Steamed Savory Custard', 'Japan · Kaiseki', 'Dashi-to-egg ratio precision (3:1) and low-steam porcelain setting', 35, 0],

  // Week 6 (Days 36-42) - Japanese Craft
  ['Day 36: Crispy Lace-Skirt Pork & Cabbage Gyoza', 'Japan · Bistro', 'Pleating thin wrappers and steaming-to-crisping with cornstarch slurry', 50, 1],
  ['Day 37: Panko-Crusted Pork Tonkatsu with Tonkatsu Sauce', 'Japan · Yoshoku', 'Fresh nama-panko breading, rest-and-double-fry crispness, and ultra-fine cabbage', 45, 0],
  ['Day 38: Dashi-maki Tamago (Rolled Japanese Omelet)', 'Japan · Washoku', 'Rectangular tamagoyaki pan layering with seasoned dashi and grated daikon', 30, 0],
  ['Day 39: Wagyu Beef Sukiyaki in Cast Iron', 'Japan · Kansai', 'Sweet warishita broth simmering with chrysanthemum greens, tofu, and raw egg dip', 45, 1],
  ['Day 40: Chilled Zaru Soba with Homemade Kaeshi Tsuyu', 'Japan · Nagano', 'Buckwheat noodle boil-and-ice-shock with aged soy-mirin dipping broth', 35, 0],
  ['Day 41: Crispy Osaka Takoyaki', 'Japan · Osaka', 'Dashi batter pouring and 90-degree skewer turning around tender octopus', 45, 0],
  ['Day 42: Uji Matcha Chiffon Roll Cake', 'Japan · Patisserie', 'Meringue whip stability and chantilly cream spiral rolling', 60, 1],

  // Week 7 (Days 43-49) - Indian Classics
  ['Day 43: Smoky Tandoori Chicken & Mint-Coriander Chutney', 'India · Punjab', 'Double marination (lemon-chili + hung yogurt spices) and high-heat blistering', 55, 1],
  ['Day 44: Velvety Butter Chicken (Murgh Makhani)', 'India · Delhi', 'Charred tikka folded into butter-tomato-kasuri methi silk gravy', 60, 1],
  ['Day 45: Royal Hyderabadi Dum Biryani', 'India · Hyderabad', 'Parboiled saffron basmati layered over spiced marinated meat, dough-sealed dum', 85, 1],
  ['Day 46: Slow-Simmered Dal Makhani', 'India · North India', 'Whole urad dal simmered to velvet creaminess with garlic, ginger, and white butter', 75, 0],
  ['Day 47: Kashmiri Lamb Rogan Josh', 'India · Kashmir', 'Saffron, fennel, dry ginger, and Kashmiri chili aromatic yogurt braise', 75, 0],
  ['Day 48: Vibrant Emerald Palak Paneer', 'India · North India', 'Blanched and ice-shocked spinach purée tempered with cumin and fresh paneer', 45, 1],
  ['Day 49: Crisp Golden Masala Dosa with Sambar & Chutney', 'India · South India', 'Fermented rice-urad batter spreading, spiced potato masala, and curry-leaf tadka', 55, 0],

  // Week 8 (Days 50-56) - Indian Regional & Sweets
  ['Day 50: Goan Tamarind & Coconut Fish Curry', 'India · Goa', 'Fresh coconut paste ground with Kashmiri chilies, coriander seeds, and kokum/tamarind', 45, 0],
  ['Day 51: Royal Malai Kofta in Cashew-Cardamom Gravy', 'India · Mughlai', 'Crisp paneer-potato dumplings served in silky toasted-cashew saffron sauce', 65, 1],
  ['Day 52: Amritsari Chole & Fluffy Bhature', 'India · Punjab', 'Tea-darkened spiced chickpeas paired with leavened fermented fried flatbreads', 65, 0],
  ['Day 53: Dry-Roasted Aloo Gobi with Ginger Juliennes', 'India · Home & Bistro', 'Moisture-free cauliflower browning with turmeric, cumin, and amchur', 40, 0],
  ['Day 54: Flaky Punjabi Samosa with Tamarind Date Chutney', 'India · Street-to-Fine', 'Ajwain shortcrust pastry triangles filled with toasted cumin-coriander potatoes', 60, 1],
  ['Day 55: Crisp Pani Puri with Spiced Mint-Tamarind Waters', 'India · Street Gastronomy', 'Semolina puris puffed crisp and filled with chilled herb-black-salt jaljeera', 50, 0],
  ['Day 56: Saffron-Rose Gulab Jamun', 'India · Mithai', 'Gentle low-heat khoya/milk-solid frying soaked in warm cardamom-rose syrup', 50, 1],

  // Week 9 (Days 57-63) - Spanish Gastronomy
  ['Day 57: Authentic Paella Valenciana with Crispy Socarrat', 'Spain · Valencia', 'Saffron sofrito, bomba rice absorption in wide pan, and high-heat bottom crust', 65, 1],
  ['Day 58: Sizzling Gambas al Ajillo', 'Spain · Madrid', 'Sweet garlic infusion in extra-virgin olive oil with guindilla chili and sherry', 25, 0],
  ['Day 59: Traditional Tortilla Española (Tortilla de Patatas)', 'Spain · Spain', 'Olive-oil-confit potatoes, caramelized onions, and clean plate-flip omelet', 50, 1],
  ['Day 60: Pulpo a la Gallega (Galician Octopus)', 'Spain · Galicia', 'Thermal-shock boiling for tender octopus dusted with smoked pimentón', 60, 0],
  ['Day 61: Bacalao al Pil Pil (Emulsified Salt Cod)', 'Spain · Basque Country', 'Physical oil-and-fish-gelatin emulsion achieved through rhythmic pan swirling', 45, 1],
  ['Day 62: Crispy Patatas Bravas with Spicy Brava & Aioli', 'Spain · Tapas', 'Double-fried potato cubes paired with smoky tomato sauce and mortar garlic aioli', 45, 0],
  ['Day 63: Creamy Croquetas de Jamón Ibérico', 'Spain · Tapas', 'Thick ham-infused béchamel chilled overnight, panko-breaded, and fried crisp', 55, 0],

  // Week 10 (Days 64-70) - Spanish Cold Classics & Mexican Heritage
  ['Day 64: Andalusian Gazpacho & Pan con Tomate', 'Spain · Andalusia', 'Silky strained vine-tomato cold emulsion with sherry vinegar and charred sourdough', 30, 0],
  ['Day 65: Oaxacan Mole Poblano', 'Mexico · Oaxaca/Puebla', 'Toasting 3 varieties of dried chilis, seeds, spices, and bitter Mexican chocolate', 85, 1],
  ['Day 66: Yucatecan Cochinita Pibil in Banana Leaves', 'Mexico · Yucatán', 'Achiote-sour-orange marinade slow-braised with pickled habanero red onions', 75, 1],
  ['Day 67: Traditional Michoacán Carnitas', 'Mexico · Michoacán', 'Pork shoulder slow-confited with orange peel, bay leaf, and milk reduction', 80, 0],
  ['Day 68: Jalisco Birria de Res & Crispy Tacos with Consommé', 'Mexico · Jalisco', 'Guajillo-ancho braised beef dipped in spiced chili fat and griddled crisp', 75, 1],
  ['Day 69: Sinaloan Aguachile Verde', 'Mexico · Sinaloa', 'Lime-cured shrimp in fresh serrano-cilantro broth with shaved cucumber & radish', 25, 0],
  ['Day 70: Chiles Rellenos with Whipped Egg Capeado', 'Mexico · Puebla', 'Blistered poblano peppers stuffed with queso fresco, airy egg-white batter fried', 55, 0],

  // Week 11 (Days 71-77) - Mexican, Peruvian & Middle Eastern
  ['Day 71: Tacos al Pastor with Charred Pineapple', 'Mexico · Mexico City', 'Achiote-guajillo pork thinly seared with sweet caramelized pineapple & handmade tortillas', 55, 1],
  ['Day 72: Traditional Molcajete Guacamole & Roasted Salsa Verde', 'Mexico · Heritage', 'Mortar-crushed Hass avocados, charred tomatillos, serrano, and warm tortilla chips', 30, 0],
  ['Day 73: Peruvian Ceviche Clásico with Leche de Tigre', 'Peru · Lima', 'Line-caught white fish cured instantaneously in fresh lime, ají limo, and choclo', 30, 1],
  ['Day 74: Nikkei Tiradito with Yellow Ají Amarillo Sauce', 'Peru · Lima (Nikkei)', 'Sashimi-cut sea bass bathed in vibrant Peruvian-Japanese citrus-ginger emulsion', 35, 0],
  ['Day 75: Slow-Roasted Za’atar Lamb Shoulder & Fire-Baked Labneh', 'Middle East · Levant', 'Herb-crusted slow roast served over whipped strained yogurt and pomegranate', 85, 1],
  ['Day 76: Artisanal Silky Hummus, Crispy Chickpeas & Warm Pita', 'Middle East · Levant', 'Peeled warm chickpeas whipped with ice water, tahini, and lemon emulsion', 45, 0],
  ['Day 77: Moroccan Lamb & Preserved Lemon Tagine', 'North Africa · Morocco', 'Saffron, ras el hanout, caramelized apricots, and toasted almonds in clay-pot braise', 75, 1],

  // Week 12 (Days 78-84) - Thai 5-Taste Balance
  ['Day 78: Authentic Tom Yum Goong (Hot & Sour Prawn Soup)', 'Thailand · Bangkok', 'Prawn-head stock infused with bruised lemongrass, galangal, makrut lime, and chili jam', 40, 1],
  ['Day 79: Street-to-Fine Pad Thai', 'Thailand · Bangkok', 'Tamarind, palm sugar, and fish sauce reduction tossed with wok-seared rice noodles', 40, 1],
  ['Day 80: Thai Green Curry (Gaeng Kiew Wan) from Scratch Paste', 'Thailand · Central Thailand', 'Mortar-pounded green chili paste fried in cracked coconut cream with Thai basil', 55, 1],
  ['Day 81: Mortar-Pounded Som Tum (Green Papaya Salad)', 'Thailand · Isan', 'Bruised shredded green papaya balanced with lime, palm sugar, fish sauce, and peanuts', 25, 0],
  ['Day 82: Southern Thai Massaman Beef Curry', 'Thailand · Southern Thailand', 'Toasted cardamom-cinnamon-clove spice blend simmered with tender chuck & potatoes', 75, 0],
  ['Day 83: Charred Pad See Ew with Wok Hei', 'Thailand · Bangkok', 'Wide fresh rice noodles blistered in dark soy over screaming wok heat', 30, 0],
  ['Day 84: Coconut Tom Kha Gai & Mango Sticky Rice', 'Thailand · Dessert & Soup', 'Gentle galangal coconut soup followed by pandan-infused sweet glutinous rice', 55, 1],

  // Week 13 (Days 85-91) - Vietnamese, Chinese & Korean
  ['Day 85: Hanoi 24-Hour Spiced Phở Bò', 'Vietnam · Hanoi', 'Charred ginger and onion broth simmered with star anise, cinnamon, and rare beef', 85, 1],
  ['Day 86: Hanoi Chả Cá Lã Vọng (Turmeric Dill Fish)', 'Vietnam · Hanoi', 'Galangal-turmeric marinated fish pan-seared in copious fresh dill and scallions', 40, 0],
  ['Day 87: Michelin Cantonese Char Siu (Honey-Glazed Roast Pork)', 'China · Hong Kong', 'Five-spice fermented red bean marinade roasted to a caramelized mahogany blister', 65, 1],
  ['Day 88: Authentic Sichuan Mapo Tofu', 'China · Chengdu', 'Fermented pixian doubanjiang, toasted málà peppercorns, and silken tofu', 35, 1],
  ['Day 89: Crispy Peking Duck Breast & Mandarin Pancakes', 'China · Beijing', 'Air-dried lacquered crispy duck skin, hoisin glaze, and thin steamed pancakes', 75, 1],
  ['Day 90: Aged Kimchi Jjigae & Crisp Pajeon Scallion Pancake', 'Korea · Seoul', 'Deeply fermented kimchi stew paired with crisp seafood-scallion pancake', 45, 0],
  ['Day 91: Modern Korean Hanwoo / Ribeye with Fermented Jang Glaze', 'Korea · Seoul Fine Dining', 'Seared prime beef glazed with aged soy-doenjang reduction and pickled perilla', 50, 1],

  // Week 14 (Days 92-98) - Michelin Signatures & Patisserie
  ['Day 92: Classic British Beef Wellington in Puff Pastry', 'UK · Michelin Classic', 'Seared fillet coated in mushroom duxelles, prosciutto, and crisp golden lattice pastry', 90, 1],
  ['Day 93: Pan-Seared Scallops with Silk Cauliflower Purée & Brown Butter', 'Europe · Michelin', 'Hard caramelized sear on dry-pack diver scallops with caper-raisin noisette', 40, 1],
  ['Day 94: Tournedos Rossini with Madeira Demi-Glace', 'France · Escoffier', 'Filet mignon over brioche crouton with seared richness and black truffle Madeira sauce', 55, 0],
  ['Day 95: Gratinéed Lobster Thermidor', 'France · Classic Luxury', 'Poached lobster meat folded into mustard-tarragon cream and broiled golden in shell', 65, 1],
  ['Day 96: French Laminated Butter Croissants (27 Layers)', 'France · Boulangerie', 'Cold butter lock-in, three precision letter folds, and honeycomb proofing', 90, 1],
  ['Day 97: Grand Marnier Soufflé with Crème Anglaise', 'France · Patisserie', 'Buttered-sugared ramekins, glossy pastry cream base, and straight vertical rise', 45, 1],
  ['Day 98: Caramelized Tarte Tatin & Vanilla Bean Crème Fraîche', 'France · Loire Valley', 'Amber copper-pan apple caramelization topped with puff pastry and inverted clean', 60, 0],

  // Week 15 (Days 99-100) - Dessert Icons & Chef Graduation Capstone
  ['Day 99: Classic Venetian Tiramisu & Torched Madagascar Crème Brûlée', 'Italy & France · Patisserie', 'Espresso-soaked savoiardi with mascarpone sabayon + glass-crisp brûlée sugar shell', 60, 1],
  ['Day 100: Michelin 3-Course Graduation Tasting Menu Service', 'Global · Master Chef Capstone', 'Synchronized timing of 1) Nikkei Crudo Appetizer, 2) Seared Duck Breast with Berry Demi-Glace, 3) Chocolate Fondant', 120, 1]
];

export function buildCulinary100Roadmap() {
  const daily_tasks = RAW_100_RECIPES.map((entry, idx) => {
    const [title, originTag, techniqueFocus, timeMins, isKeystone] = entry;
    const dayNumber = idx + 1;
    const weekNumber = Math.min(15, Math.floor(idx / 7) + 1);
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayOfWeek = daysOfWeek[idx % 7];

    return {
      week_number: weekNumber,
      day_number: dayNumber,
      day_of_week: dayOfWeek,
      title,
      micro_steps: [
        `Mise en Place (${originTag}): Scale ingredients, sharpen chef knife, and prep precision cuts for ${title.replace(/^Day \d+:\s*/, '')}.`,
        `Core Technique Drill: Execute ${techniqueFocus}.`,
        `Seasoning & Thermal Calibration: Taste-test salt, acidity, and internal temperature before plating.`,
        `Restaurant Plating & Chef Log: Plate on warmed/chilled tableware, garnish cleanly, and record flavor notes in Taskler.`
      ],
      rationale: `${originTag} restaurant benchmark — develops mastery in ${techniqueFocus.toLowerCase()}.`,
      time_estimate_mins: timeMins,
      category: dayNumber === 100 ? 'review' : 'action',
      is_keystone: isKeystone
    };
  });

  return {
    strategy_summary:
      '100-Day International Restaurant Chef Roadmap: Progresses sequentially from Escoffier French mother sauces and Italian pasta/risotto to Japanese dashi/sushi, Indian tandoor/dum, Spanish-Mexican-Peruvian heritage, Thai/Asian wok craft, and Michelin pastry capstones.',
    phases: CULINARY_PHASES,
    weeks: CULINARY_WEEKS,
    daily_tasks
  };
}
