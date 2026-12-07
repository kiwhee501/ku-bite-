import fs from "node:fs";
import path from "node:path";
import * as yaml from "js-yaml";

const DEFAULT_INPUT = "/Users/rosso/Downloads/cafeteria_raw_data.md";
const OUTPUT_PATH = path.resolve(process.cwd(), "src/data/kuActualMenus.json");

const CAFETERIA_EN_META = {
  CAF01: {
    name_en: "Sudang Samyang Faculty House — Songrim",
    short_name_en: "Songrim (Faculty House)",
    building_en: "Sudang Samyang Faculty House, 3F (Dinner floor TBD)",
    campus_zone: "Main / Humanities & Social Sciences Campus",
    hours_en: "Lunch 11:00–14:00 (Last order 13:30) · Dinner 17:00–21:00 (Last order 19:30, not on 3F) · Closed weekends & holidays",
  },
  CAF02: {
    name_en: "Science Campus Student Cafeteria",
    short_name_en: "Science Campus Cafeteria",
    building_en: "Aegineung Student Hall (애기능생활관), 2F",
    campus_zone: "Science & Engineering Campus",
    hours_en: "Student: Breakfast 08:00–09:30, Lunch 11:00–13:30 · Faculty: Lunch 11:00–14:00, Dinner 17:30–19:00",
  },
  CAF03: {
    name_en: "Anam Dormitory Cafeteria",
    short_name_en: "Anam Dorm Cafeteria",
    building_en: "Anam Residence Hall Admin Bldg, 2F",
    campus_zone: "Dormitory Area",
    hours_en: "₩1,000 Breakfast 08:00–09:30 · Lunch 11:30–14:00 · Dinner 17:00–19:00 · Ramen/Takeout 08:00–19:00",
  },
  CAF04: {
    name_en: "Sanhak Hall Cafeteria",
    short_name_en: "Sanhak Hall (R&D Center)",
    building_en: "Science Campus Sanhak Hall (산학관), 1F",
    campus_zone: "Science & Engineering Campus",
    hours_en: "Lunch 11:20–13:50 · Dinner 17:30–18:50 (Last order 18:30) · Sat Lunch only 11:20–13:30",
  },
  CAF05: {
    name_en: "Student Union Cafeteria",
    short_name_en: "Student Union (학생회관)",
    building_en: "Student Union Building (학생회관), 2F",
    campus_zone: "Main / Central Campus",
    hours_en: "Breakfast 08:00–09:30 · Lunch 11:00–14:00 · No Dinner service",
  },
  CAF06: {
    name_en: "Alumni Hall Student Cafeteria",
    short_name_en: "Alumni Hall (교우회관)",
    building_en: "KU Alumni Hall (교우회관, floor unconfirmed)",
    campus_zone: "Main / East Campus",
    hours_en: "Weekdays 10:00 AM–7:30 PM (until 6:00 PM during breaks) · Sat 10:00 AM–3:00 PM",
  },
};

function main() {
  const inputPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_INPUT;
  const markdown = fs.readFileSync(inputPath, "utf8");

  const yamlMatches = [...markdown.matchAll(/```yaml\n([\s\S]*?)\n```/g)];
  if (yamlMatches.length < 2) {
    throw new Error(`Expected at least 2 YAML code blocks in ${inputPath}, found ${yamlMatches.length}`);
  }

  const meta = yaml.load(yamlMatches[0][1]);
  const menuBlock = yaml.load(yamlMatches[1][1]);

  const cafeterias = (meta.cafeterias || []).map((caf) => {
    const enMeta = CAFETERIA_EN_META[caf.cafeteria_id] || {};
    return {
      ...caf,
      cafeteria_name_en: enMeta.name_en || caf.cafeteria_name,
      short_name_en: enMeta.short_name_en || caf.cafeteria_name,
      location_en: enMeta.building_en || caf.location,
      campus_zone: enMeta.campus_zone || "Korea University Campus",
      hours_en: enMeta.hours_en || caf.hours,
    };
  });

  const menus = (menuBlock.menus || []).map((menu) => ({
    ...menu,
    allergens: Array.isArray(menu.allergens) ? menu.allergens : [],
    confirmed_allergens: Array.isArray(menu.confirmed_allergens) ? menu.confirmed_allergens : [],
    estimated_allergens: Array.isArray(menu.estimated_allergens) ? menu.estimated_allergens : [],
    ingredients: Array.isArray(menu.ingredients) ? menu.ingredients : [],
    meal_components: Array.isArray(menu.meal_components) ? menu.meal_components : [],
    available_days: Array.isArray(menu.available_days) ? menu.available_days : [],
    optional_sides: Array.isArray(menu.optional_sides) ? menu.optional_sides : [],
    origin_notes: Array.isArray(menu.origin_notes) ? menu.origin_notes : [],
  }));

  const payload = {
    dataset_id: "ku_actual",
    dataset_label: "KU Actual Cafeteria Data (Nov 23–27, 2026)",
    is_sample: false,
    start_date: meta.start_date || null,
    end_date: meta.end_date || null,
    cafeterias,
    menus,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2), "utf8");
  console.log(`Converted ${cafeterias.length} cafeterias and ${menus.length} menus -> ${OUTPUT_PATH}`);
}

main();
