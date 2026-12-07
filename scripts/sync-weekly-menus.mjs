import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const DATA_PATH = path.resolve(process.cwd(), "src/data/kuActualMenus.json");

const WEEKLY_SOURCES = [
  {
    cafeteria_id: "CAF02",
    url: "https://www.korea.ac.kr/ko/504/subview.do",
    cacheFile: "/tmp/ku_504.html",
  },
  {
    cafeteria_id: "CAF03",
    url: "https://www.korea.ac.kr/ko/505/subview.do",
    cacheFile: "/tmp/ku_505.html",
  },
  {
    cafeteria_id: "CAF04",
    url: "https://www.korea.ac.kr/ko/506/subview.do",
    cacheFile: "/tmp/ku_506.html",
  },
  {
    cafeteria_id: "CAF05",
    url: "https://www.korea.ac.kr/ko/508/subview.do",
    cacheFile: "/tmp/ku_508.html",
  },
];

const ALLERGEN_RULES = [
  {
    ko: "난류",
    regex: /계란|달걀|에그|오믈렛|후라이|마요|카르보나라|까르보나라|메추리알|알탕|계란국|계란찜|계란말이|유정란|구운계란|삶은계란|타르타르/,
  },
  {
    ko: "우유",
    regex: /우유|치즈|크림|버터|요플레|요구르트|라떼|로제|까르보나라|카르보나라|콘치즈|그라탕|모짜렐라|체다|요거트/,
  },
  {
    ko: "밀",
    regex: /면|우동|스파게티|파스타|라면|수제비|칼국수|국수|짜장|자장|짬뽕|돈가스|돈까스|치킨가스|생선가스|오징어가스|가츠|카츠|커틀릿|함박|빵|버거|고로케|크로켓|만두|핫도그|멘보샤|호떡|탕수육|유린기|깐풍|강정|건빵|마카로니|푸실리|김말이|꽃빵|미니카츠|부침|전\b|감자채전|오꼬노미|튀김|프라이/,
  },
  {
    ko: "대두",
    regex: /두부|콩|된장|간장|두유|유부|비지|순두부|청국장|마파|강된장|춘장|짜장|자장|미소국|팽이장국|불고기|장조림|갈비|조림|볶음|덮밥|찌개|국\b/,
  },
  { ko: "땅콩", regex: /땅콩|하루견과|피넛/ },
  { ko: "호두", regex: /호두|하루견과|월넛/ },
  { ko: "잣", regex: /잣\b|잣죽/ },
  { ko: "메밀", regex: /메밀|소바|막국수/ },
  { ko: "새우", regex: /새우|멘보샤|감바스|삼선|해물/ },
  { ko: "게", regex: /게살|크랩|맛살|꽃게/ },
  { ko: "조개류", regex: /조개|굴\b|홍합|바지락|우렁|모시조개|해물|짬뽕/ },
  { ko: "오징어", regex: /오징어|해물|짬뽕/ },
  { ko: "고등어", regex: /고등어/ },
  {
    ko: "돼지고기",
    regex: /돼지|돈육|돈가스|돈까스|제육|삼겹|목살|베이컨|햄|소시지|비엔나|핫도그|탕수육|돈사태|보쌈|수육|돈채|미니카츠|육전|고기경단|고추장불고기|부대찌개|감자탕/,
  },
  {
    ko: "쇠고기",
    regex: /소고기|쇠고기|우육|우삼겹|차돌|소불고기|함박|스테이크|사골|갈비탕|설렁탕|육개장/,
  },
  { ko: "닭고기", regex: /닭|치킨|계육|닭죽|불닭|치킨가스|삼계탕|지코바/ },
  { ko: "복숭아", regex: /복숭아/ },
  { ko: "토마토", regex: /토마토|케찹|케첩|로제/ },
];

const KO_DISH_GLOSSARY = [
  ["참치마요컵밥", "Tuna Mayo Rice Cup"],
  ["미트볼카레라이스", "Meatball Curry Rice"],
  ["로제스파게티", "Rosé Spaghetti & Chicken Cutlet"],
  ["우삼겹된장찌개", "Beef Brisket Soybean Paste Stew"],
  ["고추잡채덮밥", "Spicy Pepper Japchae Rice Bowl"],
  ["떡갈비컵밥", "Grilled Beef Patty Rice Cup"],
  ["떡갈비 컵밥 세트", "Grilled Beef Patty Rice Cup Set"],
  ["순두부백탕", "Mild Soft Tofu Soup"],
  ["돼지고기콩나물덮밥", "Pork & Bean Sprout Rice Bowl"],
  ["훈제오리&부추무침", "Smoked Duck & Chive Salad Set"],
  ["베이컨마늘볶음밥", "Bacon & Garlic Fried Rice"],
  ["돼지고기김치컵밥", "Pork & Kimchi Rice Cup"],
  ["들깨수제비", "Perilla Seed Hand-Torn Noodle Soup"],
  ["일식우삼겹덮밥", "Japanese-Style Beef Belly Rice Bowl"],
  ["돈가스김치나베", "Pork Cutlet Kimchi Hot Pot"],
  ["사골우거지탕", "Beef Bone & Cabbage Soup"],
  ["치킨마요컵밥", "Chicken Mayo Rice Cup"],
  ["치킨마요 컵밥 세트", "Chicken Mayo Rice Cup Set"],
  ["영양닭죽", "Savory Chicken Rice Porridge"],
  ["고깃집볶음밥", "Korean BBQ-Style Fried Rice & Egg"],
  ["부대찌개", "Budae Jjigae (Spicy Sausage & Kimchi Stew)"],
  ["왕만두전골", "Jumbo Dumpling Hot Pot"],
  ["장조림컵밥", "Soy-Braised Beef Rice Cup"],
  ["소고기미역국", "Beef & Seaweed Soup Set"],
  ["튀김어묵우동", "Tempura & Fish Cake Udon"],
  ["해물누룽지탕", "Seafood & Crispy Rice Soup"],
  ["제육볶음", "Spicy Stir-Fried Pork Set"],
  ["양념치킨 컵밥 세트", "Sweet & Spicy Chicken Rice Cup Set"],
  ["김치치즈 주먹밥 세트", "Kimchi & Cheese Rice Ball Set"],
  ["비지찌개", "Ground Soybean & Pork Stew"],
  ["고추참치덮밥", "Spicy Tuna Rice Bowl"],
  ["간장버터 주먹밥 세트", "Soy Butter Rice Ball Set"],
  ["대패삼겹숙주 덮밥", "Thin-Sliced Pork Belly & Bean Sprout Bowl"],
  ["뚝배기김치우동", "Hot Stone Pot Kimchi Udon"],
  ["참치마요 컵밥 세트", "Tuna Mayo Rice Cup Set"],
  ["묵은지 삼겹 주먹밥 세트", "Aged Kimchi & Pork Belly Rice Ball Set"],
  ["치즈돈가스&새우튀김", "Cheese Pork Cutlet & Fried Shrimp"],
  ["차돌순두부찌개", "Beef Brisket Soft Tofu Stew"],
  ["순두부찌개", "Spicy Soft Tofu Stew"],
  ["닭갈비 컵밥 세트", "Spicy Chicken Stir-Fry Rice Cup Set"],
  ["소불고기 주먹밥 세트", "Beef Bulgogi Rice Ball Set"],
  ["소고기육개장", "Spicy Beef & Scallion Soup"],
  ["육개장", "Spicy Beef & Vegetable Soup"],
  ["감자탕집볶음밥", "Pork Bone Stew-Style Fried Rice"],
  ["돈가스 컵밥 세트", "Pork Cutlet Rice Cup Set"],
  ["참치마요 주먹밥 세트", "Tuna Mayo Rice Ball Set"],
  ["마파두부덮밥", "Mapo Tofu Rice Bowl"],
  ["햄마요덮밥", "Ham & Mayo Rice Bowl"],
  ["함박스테이크*데미소스", "Hamburg Steak with Demi-Glace"],
  ["고기짬뽕덮밥", "Pork Jjamppong Sauce Rice Bowl"],
  ["고기김치볶음밥", "Pork & Kimchi Fried Rice"],
  ["직화고추장불고기", "Charcoal Spicy Gochujang Pork Bulgogi"],
  ["황태해장국", "Dried Pollack Hangover Soup"],
  ["하이라이스", "Japanese-Style Hayashi Beef Rice"],
  ["돼지국밥", "Korean Pork Bone Rice Soup"],
  ["돈사태양념찜", "Braised Pork Shank Set"],
  ["소고기톳밥*양념장", "Beef & Seaweed Rice with Soy Dressing"],
  ["경양식왕돈까스", "Korean-Style Jumbo Pork Cutlet"],
  ["깻잎닭갈비덮밥", "Spicy Perilla Chicken Rice Bowl"],
  ["훈제오리볶음밥", "Smoked Duck Fried Rice"],
  ["소고기무국", "Clear Beef & Radish Soup"],
  ["참치마요삼각김밥", "Tuna Mayo Triangle Kimbap Set"],
  ["우렁강된장비빔밥", "Freshwater Snail & Soybean Bibimbap"],
  ["치즈불닭밥버거", "Cheese Spicy Chicken Rice Burger"],
  ["돈육김치찌개", "Pork & Kimchi Stew"],
  ["마파소고기가지덮밥", "Mapo Beef & Eggplant Rice Bowl"],
  ["새송이소불고기밥버거", "King Oyster Mushroom & Beef Bulgogi Rice Burger"],
  ["삼겹살고추장볶음&상추쌈", "Gochujang Pork Belly & Lettuce Wraps"],
  ["지코바치밥", "Charcoal-Style Glazed Chicken & Rice"],
  ["해물순두부찌개", "Seafood Soft Tofu Stew"],
  ["김치참치밥버거", "Kimchi & Tuna Rice Burger"],
  ["돈육찹스테이크", "Korean-Style Diced Pork Chop Steak"],
  ["아비꼬카레우동", "Japanese Curry Udon"],
  ["김치손수제비", "Kimchi Hand-Torn Noodle Soup"],
  ["매콤제육밥버거", "Spicy Stir-Fried Pork Rice Burger"],
  ["마늘보쌈", "Garlic Boiled Pork Wraps (Bossam)"],
  ["햄김치컵밥", "Ham & Kimchi Rice Cup"],
  ["닭곰탕", "Slow-Simmered Chicken Soup"],
  ["돈가스카레덮밥", "Curry Pork Cutlet Rice Bowl"],
  ["치밥", "Glazed Chicken & Rice Bowl"],
  ["참치김치찌개", "Tuna & Kimchi Stew"],
  ["소시지오므라이스", "Sausage Omelet Rice"],
  ["제주식해장국", "Jeju-Style Beef Hangover Soup"],
  ["제육컵밥", "Spicy Pork Rice Cup"],
  ["오징어찌개", "Spicy Squid & Radish Stew"],
  ["월드셰프-톰카까이", "World Chef: Tom Kha Gai (Thai Coconut Chicken Soup)"],
  ["돌솥비빔밥", "Hot Stone Pot Bibimbap"],
  ["닭개장", "Spicy Shredded Chicken & Scallion Soup"],
  ["불고기컵밥", "Beef Bulgogi Rice Cup"],
  ["황태김치해장국", "Dried Pollack & Kimchi Hangover Soup"],
  ["풀드포크부리또볼", "Pulled Pork Burrito Bowl"],
  ["안동찜닭", "Andong Braised Soy Chicken"],
  ["돼지고기고추장찌개", "Spicy Gochujang Pork Stew"],
];

const KO_TOKEN_ENGLISH = [
  ["소고기", "Beef"],
  ["쇠고기", "Beef"],
  ["차돌", "Beef Brisket"],
  ["우삼겹", "Beef Belly"],
  ["돼지고기", "Pork"],
  ["돈육", "Pork"],
  ["삼겹살", "Pork Belly"],
  ["제육", "Spicy Pork"],
  ["풀드포크", "Pulled Pork"],
  ["햄", "Ham"],
  ["소시지", "Sausage"],
  ["치킨", "Chicken"],
  ["찜닭", "Braised Chicken"],
  ["닭곰탕", "Chicken Soup"],
  ["닭개장", "Spicy Chicken Soup"],
  ["닭", "Chicken"],
  ["훈제오리", "Smoked Duck"],
  ["참치", "Tuna"],
  ["새우", "Shrimp"],
  ["해물", "Seafood"],
  ["오징어", "Squid"],
  ["황태", "Dried Pollack"],
  ["두부", "Tofu"],
  ["순두부", "Soft Tofu"],
  ["김치", "Kimchi"],
  ["치즈", "Cheese"],
  ["마요", "Mayo"],
  ["불닭", "Spicy Chicken"],
  ["불고기", "Bulgogi"],
  ["카레", "Curry"],
  ["우동", "Udon"],
  ["라면", "Ramen"],
  ["파스타", "Pasta"],
  ["스파게티", "Spaghetti"],
  ["오므라이스", "Omelet Rice"],
  ["부리또볼", "Burrito Bowl"],
  ["돈가스", "Pork Cutlet"],
  ["돈까스", "Pork Cutlet"],
  ["볶음밥", "Fried Rice"],
  ["비빔밥", "Bibimbap"],
  ["컵밥", "Rice Cup"],
  ["덮밥", "Rice Bowl"],
  ["밥버거", "Rice Burger"],
  ["주먹밥", "Rice Ball"],
  ["해장국", "Hangover Soup"],
  ["국밥", "Rice Soup"],
  ["곰탕", "Rich Soup"],
  ["찌개", "Stew"],
  ["된장찌개", "Soybean Paste Stew"],
  ["미역국", "Seaweed Soup"],
  ["수제비", "Hand-Torn Noodle Soup"],
  ["샐러드", "Salad"],
  ["세트", "Set"],
];

function computeBudgetCategory(price) {
  if (price < 3000) return "B1";
  if (price < 5000) return "B2";
  if (price < 7000) return "B3";
  if (price < 10000) return "B4";
  return "B5";
}

function computeCalorieCategory(kcal) {
  if (kcal < 400) return "C1";
  if (kcal < 600) return "C2";
  if (kcal < 800) return "C3";
  if (kcal < 1000) return "C4";
  return "C5";
}

function normalizeKo(text) {
  return (text || "").replace(/\s+/g, "").replace(/[()[\]*.,]/g, "").trim();
}

function extractPriceWithSource(text, fallback) {
  const match = text.match(/([\d,]+)\s*₩|₩\s*([\d,]+)/);
  if (match) {
    const raw = (match[1] || match[2]).replace(/,/g, "");
    const num = Number(raw);
    if (!Number.isNaN(num) && num > 0) {
      return { price: num, isEstimated: false };
    }
  }
  return { price: fallback, isEstimated: true };
}

function extractPrice(text, fallback) {
  return extractPriceWithSource(text, fallback).price;
}

function mapMealPeriod(mealTypeRaw) {
  if (/아침|조식/.test(mealTypeRaw)) return "BREAKFAST";
  if (/중식|점심/.test(mealTypeRaw)) return "LUNCH";
  if (/석식|저녁/.test(mealTypeRaw)) return "DINNER";
  return "UNKNOWN";
}

function parseDateAndDay(dateText) {
  const dateMatch = dateText.match(/(\d{4})\.(\d{2})\.(\d{2})/);
  const dayMatch = dateText.match(/\(\s*([월화수목금토일])\s*\)/);
  const serving_date = dateMatch
    ? `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`
    : null;
  const day_of_week = dayMatch ? dayMatch[1] : null;
  return { serving_date, day_of_week };
}

function splitCellLines($, cell) {
  const htmlStr = ($(cell).html() || "").replace(/<br\s*\/?>/gi, "\n");
  const text = cheerio.load(`<div>${htmlStr}</div>`)("div").text();
  return text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function parseTableRows(html) {
  const $ = cheerio.load(html);
  const table = $("table").first();
  if (!table.length) return [];

  const parsedRows = [];
  const activeSpans = [];

  table.find("tr").each((rowIdx, tr) => {
    if (rowIdx === 0) return;

    const cells = $(tr).children("th, td").toArray();
    const rowCols = [];
    let cellIdx = 0;

    for (let col = 0; col < 5; col++) {
      if (activeSpans[col] && activeSpans[col].remaining > 0) {
        rowCols[col] = {
          text: activeSpans[col].text,
          lines: activeSpans[col].lines,
          colspan: 1,
        };
        activeSpans[col].remaining -= 1;
      } else if (cellIdx < cells.length) {
        const cell = cells[cellIdx++];
        const colspan = Number($(cell).attr("colspan") || "1");
        const rowspan = Number($(cell).attr("rowspan") || "1");
        const lines = splitCellLines($, cell);
        const text = lines.join(" ").trim();

        rowCols[col] = { text, lines, colspan };
        if (rowspan > 1) {
          activeSpans[col] = { remaining: rowspan - 1, text, lines };
        }
        for (let c = 1; c < colspan; c++) {
          col++;
          rowCols[col] = { text: "", lines: [], colspan: 1 };
        }
      } else {
        rowCols[col] = { text: "", lines: [], colspan: 1 };
      }
    }

    parsedRows.push(rowCols);
  });

  return parsedRows;
}

function isUnavailableMessage(text) {
  return (
    !text ||
    /등록된\s*식단내용이\(가\)\s*없습니다/.test(text) ||
    /미운영|휴무|공휴일|운영없음/.test(text)
  );
}

function cleanOriginAndSides(lines) {
  const components = [];
  const origin_notes = [];
  const optional_sides = [];

  for (const line of lines) {
    if (!line || /^[\s-]+$/.test(line)) continue;
    if (/^\(.*원산지|^\([^)]*산\)$/.test(line) || /^-\s*제공되는|^-\s*원산지|^-\s*알레르기/.test(line)) {
      origin_notes.push(line.replace(/^\(|\)$/g, ""));
      continue;
    }
    if (/^\(사이드메뉴[:：]/.test(line)) {
      optional_sides.push(line.replace(/^\(사이드메뉴[:：]\s*|\)$/g, "").trim());
      continue;
    }
    if (/^\*.*이벤트\*$/.test(line)) {
      continue;
    }
    if (/^[₩\d,\s]+₩?$/.test(line)) {
      continue;
    }
    components.push(line);
  }

  return { components, origin_notes, optional_sides };
}

function parseCaf02(rows, meta) {
  const records = [];
  for (const cols of rows) {
    const { serving_date, day_of_week } = parseDateAndDay(cols[0].text);
    const mealType = cols[1].text;
    const meal_period = mapMealPeriod(mealType);
    const lines = cols[3].lines;
    if (!serving_date || isUnavailableMessage(cols[3].text)) continue;

    const sections = [];
    let current = null;
    for (const line of lines) {
      const secMatch = line.match(/^\[(학생식당|교직원식당)\]\s*(.*)$/);
      if (secMatch) {
        if (current) sections.push(current);
        current = {
          cornerBase: secMatch[1],
          price: extractPrice(secMatch[2], secMatch[1] === "교직원식당" ? 7500 : 6500),
          lines: [],
        };
      } else if (current) {
        current.lines.push(line);
      }
    }
    if (current) sections.push(current);

    for (const sec of sections) {
      if (sec.cornerBase === "학생식당" && meal_period === "BREAKFAST") {
        for (const line of sec.lines) {
          const abMatch = line.match(/^([AB])\s*(.+)$/);
          if (abMatch) {
            const items = abMatch[2].split(/\s+/).filter(Boolean);
            records.push({
              cafeteria_id: "CAF02",
              cafeteria_name: meta.cafeteria_name,
              location: meta.location,
              serving_date,
              day_of_week,
              meal_period,
              corner: `학생식당 ${abMatch[1]}`,
              price_krw: sec.price,
              meal_components: items,
              optional_sides: [],
              origin_notes: [],
              source: meta.source,
            });
          }
        }
      } else {
        const { components, origin_notes, optional_sides } = cleanOriginAndSides(sec.lines);
        const rawTokens = components.flatMap((line) => line.split(/\s+/)).filter(Boolean);
        const tokens =
          rawTokens.length > 1 && /의$/.test(rawTokens[0])
            ? [`${rawTokens[0]} ${rawTokens[1]}`, ...rawTokens.slice(2)]
            : rawTokens;
        if (tokens.length > 0) {
          records.push({
            cafeteria_id: "CAF02",
            cafeteria_name: meta.cafeteria_name,
            location: meta.location,
            serving_date,
            day_of_week,
            meal_period,
            corner: sec.cornerBase,
            price_krw: sec.price,
            meal_components: tokens,
            optional_sides,
            origin_notes,
            source: meta.source,
          });
        }
      }
    }
  }
  return records;
}

function parseCaf03(rows, meta) {
  const records = [];
  for (const cols of rows) {
    const { serving_date, day_of_week } = parseDateAndDay(cols[0].text);
    const mealType = cols[1].text;
    const meal_period = mapMealPeriod(mealType);
    if (!serving_date || isUnavailableMessage(cols[3].text)) continue;

    const price = extractPrice(cols[3].text, meal_period === "BREAKFAST" ? 1000 : 6000);
    const { components, origin_notes, optional_sides } = cleanOriginAndSides(cols[3].lines);
    if (components.length === 0) continue;

    if (meal_period === "BREAKFAST" && components.some((c) => /^or\s+/i.test(c) || /\s+or\s+/i.test(c))) {
      const joined = components.join(" ");
      const splitChoices = joined.split(/\s+or\s+/i).map((s) => s.trim()).filter(Boolean);
      for (const choice of splitChoices) {
        records.push({
          cafeteria_id: "CAF03",
          cafeteria_name: meta.cafeteria_name,
          location: meta.location,
          serving_date,
          day_of_week,
          meal_period,
          corner: mealType || "조식",
          price_krw: price,
          meal_components: [choice],
          optional_sides,
          origin_notes,
          source: meta.source,
        });
      }
    } else {
      records.push({
        cafeteria_id: "CAF03",
        cafeteria_name: meta.cafeteria_name,
        location: meta.location,
        serving_date,
        day_of_week,
        meal_period,
        corner: mealType || "일반",
        price_krw: price,
        meal_components: components,
        optional_sides,
        origin_notes,
        source: meta.source,
      });
    }
  }
  return records;
}

function parseCaf04(rows, meta) {
  const records = [];
  for (const cols of rows) {
    const { serving_date, day_of_week } = parseDateAndDay(cols[0].text);
    const mealType = cols[1].text;
    const title = cols[2].text;
    const meal_period = mapMealPeriod(mealType);
    if (!serving_date || isUnavailableMessage(cols[3].text)) continue;

    const lines = cols[3].lines;
    const koreanLine = lines.find((l) => /[가-힣]/.test(l)) || lines[0] || "";
    const englishLine = lines.find((l) => !/[가-힣]/.test(l) && /[A-Za-z]/.test(l)) || "";
    const items = koreanLine.split(/\s+/).filter(Boolean);
    if (items.length === 0) continue;

    const priceInfo = extractPriceWithSource(cols[3].text, 6500);

    records.push({
      cafeteria_id: "CAF04",
      cafeteria_name: meta.cafeteria_name,
      location: meta.location,
      serving_date,
      day_of_week,
      meal_period,
      corner: title || mealType || "중식",
      price_krw: priceInfo.price,
      price_estimated: priceInfo.isEstimated,
      meal_components: items,
      hint_en: englishLine,
      optional_sides: [],
      origin_notes: [],
      source: meta.source,
    });
  }
  return records;
}

function parseCaf05(rows, meta) {
  const records = [];
  for (const cols of rows) {
    const { serving_date, day_of_week } = parseDateAndDay(cols[0].text);
    const mealType = cols[1].text;
    const meal_period = mapMealPeriod(mealType);
    if (!serving_date || isUnavailableMessage(cols[3].text)) continue;

    const { components, origin_notes, optional_sides } = cleanOriginAndSides(cols[3].lines);
    if (components.length === 0) continue;

    const defaultPrice = /천원|아침|조식/.test(mealType) ? 1000 : 6500;
    const priceInfo = extractPriceWithSource(cols[3].text, defaultPrice);
    const priceEstimated = priceInfo.isEstimated && !/천원|아침|조식/.test(mealType);
    records.push({
      cafeteria_id: "CAF05",
      cafeteria_name: meta.cafeteria_name,
      location: meta.location,
      serving_date,
      day_of_week,
      meal_period,
      corner: mealType,
      price_krw: priceInfo.price,
      price_estimated: priceEstimated,
      meal_components: components,
      optional_sides,
      origin_notes,
      source: meta.source,
    });
  }
  return records;
}

function detectAllergensFromText(text, hintEn = "") {
  const found = [];
  for (const rule of ALLERGEN_RULES) {
    if (rule.regex.test(text)) {
      found.push(rule.ko);
    }
  }
  if (hintEn) {
    if (/\bpork\b/i.test(hintEn) && !found.includes("돼지고기")) found.push("돼지고기");
    if (/\bbeef\b/i.test(hintEn) && !found.includes("쇠고기")) found.push("쇠고기");
    if (/\bchicken\b/i.test(hintEn) && !found.includes("닭고기")) found.push("닭고기");
    if (/\bshrimp\b/i.test(hintEn) && !found.includes("새우")) found.push("새우");
    if (/\begg\b/i.test(hintEn) && !found.includes("난류")) found.push("난류");
    if (/\bcheese|cream|milk\b/i.test(hintEn) && !found.includes("우유")) found.push("우유");
  }
  return Array.from(new Set(found));
}

function estimateCalories(menuNameKo, components, mealPeriod) {
  const main = menuNameKo || "";
  const joined = `${main} ${components.join(" ")}`;
  if (/죽\b|샐러드$/.test(main)) return 460;
  if (/삼각김밥|주먹밥/.test(main)) return 490;
  if (/돈가스|돈까스|치킨가스|탕수육|함박|치즈|크림|로제|베이컨|보쌈|카츠/.test(joined)) {
    return components.length >= 6 ? 870 : 790;
  }
  if (/국밥|비빔밥|컵밥|밥버거/.test(main)) {
    return mealPeriod === "BREAKFAST" ? 560 : 680;
  }
  if (/찌개|탕|국|불고기|덮밥|카레|하이라이스|볶음밥|우동|수제비/.test(main)) {
    return components.length >= 6 ? 750 : 670;
  }
  return mealPeriod === "BREAKFAST" ? 550 : 690;
}

function fallbackEnglishName(menuNameKo) {
  for (const [koKey, enVal] of KO_DISH_GLOSSARY) {
    if (menuNameKo.includes(koKey)) return enVal;
  }
  const parts = [];
  for (const [koTok, enTok] of KO_TOKEN_ENGLISH) {
    if (menuNameKo.includes(koTok) && !parts.includes(enTok)) {
      parts.push(enTok);
    }
  }
  if (parts.length > 0) {
    return parts.join(" ");
  }
  return `${menuNameKo} Meal Set`;
}

function fallbackEnglishDescription(menuNameEn, components, mealPeriod, corner, hintEn) {
  const count = components.length;
  const periodLabel =
    mealPeriod === "BREAKFAST"
      ? "morning meal"
      : mealPeriod === "DINNER"
      ? "evening meal"
      : "campus meal";
  if (hintEn) {
    const cleanHint = hintEn.slice(0, 140).trim();
    return `${menuNameEn} served as a ${periodLabel} with sides (${cleanHint}).`;
  }
  return `${menuNameEn} served as a ${count > 1 ? `${count}-item ` : ""}${periodLabel} at ${corner}.`;
}

async function enrichNewMenusWithGemini(newItems) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  if (!apiKey || newItems.length === 0) return new Map();

  const resultMap = new Map();
  const batchSize = 20;

  for (let i = 0; i < newItems.length; i += batchSize) {
    const batch = newItems.slice(i, i + batchSize).map((item) => ({
      menu_id: item.menu_id,
      menu_name_ko: item.menu_name_ko,
      meal_components: item.meal_components,
      hint_en: item.hint_en || "",
      meal_period: item.meal_period,
    }));

    const prompt = [
      "You are converting Korean university cafeteria menus into structured English JSON for international students.",
      "Allowed allergen keys (ONLY use these exact Korean strings):",
      '["난류","우유","메밀","땅콩","대두","밀","고등어","게","새우","돼지고기","복숭아","토마토","아황산류","호두","닭고기","쇠고기","오징어","조개류","잣"]',
      "For each item return:",
      '{ "items": [{ "menu_id": string, "menu_name_en": string, "description_en": string (1 clear sentence in English describing taste/ingredients), "calories_kcal": number (350-1100), "ingredients": string[] (in Korean), "estimated_allergens": string[] }] }',
      `Input: ${JSON.stringify(batch)}`,
    ].join("\n");

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!res.ok) continue;
      const payload = await res.json();
      const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;
      const parsed = JSON.parse(rawText);
      for (const entry of parsed.items || []) {
        if (entry?.menu_id) {
          resultMap.set(entry.menu_id, entry);
        }
      }
    } catch {
      // Fallback silently
    }
  }

  return resultMap;
}

async function fetchHtml(source, useCache) {
  if (useCache && fs.existsSync(source.cacheFile)) {
    return fs.readFileSync(source.cacheFile, "utf8");
  }
  const res = await fetch(source.url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; KUBiteWeeklySync/1.0)",
    },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${source.url}: HTTP ${res.status}`);
  }
  return await res.text();
}

async function main() {
  const useCache = process.argv.includes("--from-cache");
  const existing = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));

  const dishCache = new Map();
  for (const m of existing.menus) {
    if (m.estimation_comment?.startsWith("Auto-synced")) continue;
    const key = normalizeKo(m.menu_name_ko);
    if (key && !dishCache.has(key)) {
      dishCache.set(key, m);
    }
  }

  const cafMetaMap = new Map(existing.cafeterias.map((c) => [c.cafeteria_id, c]));
  const fixedMenus = existing.menus.filter((m) => m.menu_type === "FIXED");

  const rawWeeklyRecords = [];
  for (const src of WEEKLY_SOURCES) {
    const meta = cafMetaMap.get(src.cafeteria_id);
    if (!meta) continue;
    const html = await fetchHtml(src, useCache);
    const rows = parseTableRows(html);

    if (src.cafeteria_id === "CAF02") rawWeeklyRecords.push(...parseCaf02(rows, meta));
    else if (src.cafeteria_id === "CAF03") rawWeeklyRecords.push(...parseCaf03(rows, meta));
    else if (src.cafeteria_id === "CAF04") rawWeeklyRecords.push(...parseCaf04(rows, meta));
    else if (src.cafeteria_id === "CAF05") rawWeeklyRecords.push(...parseCaf05(rows, meta));
  }

  if (rawWeeklyRecords.length === 0) {
    throw new Error("Parsed 0 weekly menu records; aborting update to protect existing data.");
  }

  const counters = { CAF02: 0, CAF03: 0, CAF04: 0, CAF05: 0 };
  const draftMenus = rawWeeklyRecords.map((rec) => {
    counters[rec.cafeteria_id] += 1;
    const seq = String(counters[rec.cafeteria_id]).padStart(3, "0");
    const menu_id = `${rec.cafeteria_id}-${seq}`;
    const menu_name_ko = rec.meal_components[0];
    return {
      ...rec,
      menu_id,
      menu_name_ko,
    };
  });

  const uncached = draftMenus.filter((d) => !dishCache.has(normalizeKo(d.menu_name_ko)));
  const geminiMap = await enrichNewMenusWithGemini(uncached);

  const enrichedWeeklyMenus = draftMenus.map((draft) => {
    const cached = dishCache.get(normalizeKo(draft.menu_name_ko));
    const ai = geminiMap.get(draft.menu_id);
    const fullText = `${draft.menu_name_ko} ${draft.meal_components.join(" ")} ${draft.optional_sides.join(" ")}`;

    const cachedValidCalories =
      cached?.calories_kcal &&
      !(cached.estimation_comment?.startsWith("Auto-synced") && cached.calories_kcal === 460)
        ? cached.calories_kcal
        : null;

    const calories_kcal =
      ai?.calories_kcal ||
      cachedValidCalories ||
      estimateCalories(draft.menu_name_ko, draft.meal_components, draft.meal_period);

    const detectedAllergens = detectAllergensFromText(fullText, draft.hint_en || "");
    const estimated_allergens = Array.from(
      new Set([...(ai?.estimated_allergens || cached?.estimated_allergens || []), ...detectedAllergens])
    );

    const menu_name_en =
      ai?.menu_name_en ||
      cached?.menu_name_en ||
      fallbackEnglishName(draft.menu_name_ko);

    const description_en =
      ai?.description_en ||
      cached?.description_en ||
      fallbackEnglishDescription(
        menu_name_en,
        draft.meal_components,
        draft.meal_period,
        draft.corner,
        draft.hint_en
      );

    const ingredients =
      ai?.ingredients && ai.ingredients.length > 0
        ? ai.ingredients
        : cached?.ingredients && cached.ingredients.length > 0
        ? cached.ingredients
        : draft.meal_components.slice(0, 5);

    const confirmed_allergens = cached?.confirmed_allergens || [];
    const allergens = Array.from(new Set([...confirmed_allergens, ...estimated_allergens]));
    const allergen_status =
      confirmed_allergens.length > 0 && estimated_allergens.length > 0
        ? "MIXED"
        : confirmed_allergens.length > 0
        ? "CONFIRMED"
        : allergens.length > 0
        ? "ESTIMATED"
        : "UNKNOWN";

    return {
      menu_id: draft.menu_id,
      menu_name_ko: draft.menu_name_ko,
      menu_name_en,
      description_en,
      price_krw: draft.price_krw,
      budget_category: computeBudgetCategory(draft.price_krw),
      cafeteria_id: draft.cafeteria_id,
      cafeteria_name: draft.cafeteria_name,
      location: draft.location,
      menu_type: "WEEKLY",
      serving_date: draft.serving_date,
      day_of_week: draft.day_of_week,
      meal_period: draft.meal_period,
      available_days: draft.day_of_week ? [draft.day_of_week] : [],
      meal_components: draft.meal_components,
      calories_kcal,
      calorie_category: computeCalorieCategory(calories_kcal),
      ingredients,
      allergens,
      confirmed_allergens,
      estimated_allergens,
      allergen_status,
      source: draft.source,
      corner: draft.corner,
      price_options_krw: {},
      optional_sides: draft.optional_sides,
      origin_notes: draft.origin_notes,
      estimated_fields: [
        ...(draft.price_estimated ? ["price_krw"] : []),
        "calories_kcal",
        "ingredients",
        "allergens",
      ],
      estimation_comment:
        "Auto-synced from Korea University weekly cafeteria schedule; calories and recipe-inferred allergens are estimated.",
    };
  });

  const allDates = enrichedWeeklyMenus
    .map((m) => m.serving_date)
    .filter(Boolean)
    .sort();
  const start_date = allDates[0] || existing.start_date;
  const end_date = allDates[allDates.length - 1] || existing.end_date;

  const mergedMenus = [...fixedMenus, ...enrichedWeeklyMenus];
  const updatedCafeterias = existing.cafeterias.map((caf) => ({
    ...caf,
    count: mergedMenus.filter((m) => m.cafeteria_id === caf.cafeteria_id).length,
  }));

  const updatedPayload = {
    dataset_id: "ku_actual",
    dataset_label: `KU Actual Cafeteria Data (${start_date} ~ ${end_date})`,
    is_sample: false,
    start_date,
    end_date,
    cafeterias: updatedCafeterias,
    menus: mergedMenus,
  };

  fs.writeFileSync(DATA_PATH, JSON.stringify(updatedPayload, null, 2), "utf8");
  console.log(
    `Synced ${enrichedWeeklyMenus.length} weekly menus (${start_date} ~ ${end_date}) + preserved ${fixedMenus.length} fixed menus. Total: ${mergedMenus.length}`
  );
  console.log("Breakdown:", counters, "| Gemini enriched:", geminiMap.size);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
