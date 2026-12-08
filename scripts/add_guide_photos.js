// Adds one Wikimedia Commons photo (after the first paragraph) to neighborhood guides that have no image yet.
// Each photo was downloaded, looked at, and its licence/author read from Commons metadata on 2026-10-18.
// Idempotent: skips articles that already contain an image block.
// Run with: MONGODB_URI="..." node scripts/add_guide_photos.js
const mongoose = require('mongoose');

const PHOTOS = [
  ["mahalle-masoudieh-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/2018-12-31_Iran%2C_Tehran%2C_Masoudieh_Palace.jpg/1280px-2018-12-31_Iran%2C_Tehran%2C_Masoudieh_Palace.jpg", "عمارت مسعودیه. عکس: Laurens R. Krol، ویکی‌مدیا کامنز، CC BY 4.0"],
  ["mahalle-darband-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Darband%2C_Teher%C3%A1n%2C_Ir%C3%A1n%2C_2016-09-18%2C_DD_13.jpg/1280px-Darband%2C_Teher%C3%A1n%2C_Ir%C3%A1n%2C_2016-09-18%2C_DD_13.jpg", "مسیر دربند و رودخانه‌ی آن. عکس: Diego Delso، ویکی‌مدیا کامنز، CC BY-SA 4.0"],
  ["mahalle-darakeh-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/2008_Darakeh_Tehran_Iran_3138798513.jpg/1280px-2008_Darakeh_Tehran_Iran_3138798513.jpg", "کنار رودخانه‌ی درکه. عکس: ninara، ویکی‌مدیا کامنز، CC BY-SA 2.0"],
  ["mahalle-ekbatan-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Ekbatan_Town%2C_Tehran%2C_Iran%2C_2025%2C_%2803%29.jpg/1280px-Ekbatan_Town%2C_Tehran%2C_Iran%2C_2025%2C_%2803%29.jpg", "بلوار و بلوک‌های شهرک اکباتان. عکس: Parsa 2au، ویکی‌مدیا کامنز، CC BY-SA 4.0"],
  ["mahalle-shahrak-gharb-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Shahrak-e_Gharb%2C_Tehran%2C_Tehran_Province%2C_Iran_%282025%29_04.jpg/1280px-Shahrak-e_Gharb%2C_Tehran%2C_Tehran_Province%2C_Iran_%282025%29_04.jpg", "برجی مسکونی و بوستانی در شهرک غرب. عکس: Parsa 2au، ویکی‌مدیا کامنز، CC BY-SA 4.0"],
  ["mahalle-vanak-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/Vanak%2C_Tehran%2C_Tehran_Province%2C_Iran_-_panoramio_%281%29.jpg/1280px-Vanak%2C_Tehran%2C_Tehran_Province%2C_Iran_-_panoramio_%281%29.jpg", "نمایی از ونک و بزرگراه. عکس: A.H Mansouri، ویکی‌مدیا کامنز، CC BY-SA 3.0"],
  ["mahalle-pounak-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Pounak_-_panoramio.jpg/1280px-Pounak_-_panoramio.jpg", "پونک شب‌هنگام. عکس: Ali Safdarian، ویکی‌مدیا کامنز، CC BY 3.0"],
  ["mahalle-pasdaran-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/Pasdaran_boulevard_shz.jpg/1280px-Pasdaran_boulevard_shz.jpg", "بلوار پاسداران. عکس: Rizorius، ویکی‌مدیا کامنز، CC BY 4.0"],
  ["mahalle-lavizan-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/2009_Park_Jangali_Lavizan_Tehran_3470035847.jpg/1280px-2009_Park_Jangali_Lavizan_Tehran_3470035847.jpg", "پارک جنگلی لویزان. عکس: ninara، ویکی‌مدیا کامنز، CC BY-SA 2.0"],
  ["mahalle-enghelab-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0b/Enghelab_Square%2C_Tehran_%2842453575204%29.jpg/1280px-Enghelab_Square%2C_Tehran_%2842453575204%29.jpg", "میدان انقلاب. عکس: Ninara، ویکی‌مدیا کامنز، CC BY 2.0"],
  ["mahalle-valiasr-tehran", "https://upload.wikimedia.org/wikipedia/commons/f/f1/Corner_of_Ahli-e_Shirazi_street_-_Valiasr_-_Tehran_%2826550325852%29.jpg", "خیابان ولیعصر، نبش خیابان اهلی شیرازی. عکس: Kamyar Adl، ویکی‌مدیا کامنز، CC BY 2.0"],
  ["mahalle-farahzad-tehran", "https://upload.wikimedia.org/wikipedia/commons/4/43/Farahzad_2019-12-25_01.jpg", "پله‌کوچه‌های فرحزاد با کوه‌های پشت آن. عکس: Sajjad Tolouei، ویکی‌مدیا کامنز، CC BY 4.0"],
  ["mahalle-javadieh-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Javadieh_Bridge_1.JPG/1280px-Javadieh_Bridge_1.JPG", "پل جوادیه در شب. عکس: Orijentolog، ویکی‌مدیا کامنز، CC BY-SA 3.0"],
  ["mahalle-bagh-ferdows-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Bagh_ferdows_4.jpg/1280px-Bagh_ferdows_4.jpg", "عمارت باغ فردوس. عکس: Hamidreza Hasani، ویکی‌مدیا کامنز، CC BY-SA 4.0"],
  ["mahalle-darabad-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Darabad_Tehran_in_Dawn.jpg/1280px-Darabad_Tehran_in_Dawn.jpg", "دره‌ی دارآباد در سپیده‌دم. عکس: ninara، ویکی‌مدیا کامنز، CC BY-SA 2.0"],
  ["mahalle-sattarkhan-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Sattarkhan%2C_Forward_TehranVilla_-_panoramio.jpg/1280px-Sattarkhan%2C_Forward_TehranVilla_-_panoramio.jpg", "خیابان ستارخان. عکس: Ali Safdarian، ویکی‌مدیا کامنز، CC BY 3.0"],
  ["mahalle-sazman-barnameh-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/South_Sazman_Barnameh%2C_Tehran%2C_Iran_-_panoramio.jpg/1280px-South_Sazman_Barnameh%2C_Tehran%2C_Iran_-_panoramio.jpg", "سازمان برنامه‌ی جنوبی با کوه‌های شمال تهران در پس‌زمینه. عکس: سید محمود جوادی، ویکی‌مدیا کامنز، CC BY 3.0"],
  ["mahalle-parvaz-tehran", "https://upload.wikimedia.org/wikipedia/commons/b/be/Parvaz_Park_8320.jpg", "پارک پرواز. عکس: GTVM92، ویکی‌مدیا کامنز، CC BY-SA 4.0"],
  ["mahalle-elahieh-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Iran_Elahiyeh%2C_Tehran%2C_Iran_%289116203127%29.jpg/1280px-Iran_Elahiyeh%2C_Tehran%2C_Iran_%289116203127%29.jpg", "خیابانی در الهیه. عکس: Ninara، ویکی‌مدیا کامنز، CC BY 2.0"],
  ["mahalle-fatemi-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Iran_-_Tehran_-_Fatemi_Street_-_panoramio.jpg/1280px-Iran_-_Tehran_-_Fatemi_Street_-_panoramio.jpg", "ساختمانی در خیابان فاطمی. عکس: Alireza Javaheri، ویکی‌مدیا کامنز، CC BY 3.0"],
  ["mahalle-navab-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Hamam_Navab_%2836%29.jpg/1280px-Hamam_Navab_%2836%29.jpg", "حمام نواب. عکس: Mohser، ویکی‌مدیا کامنز، CC BY-SA 4.0"],
  ["mahalle-karimkhan-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/7tir-karimkhan.jpg/1280px-7tir-karimkhan.jpg", "تقاطعی در خیابان کریم‌خان. عکس: Nasser-sadeghi، ویکی‌مدیا کامنز، CC BY-SA 3.0"],
  ["mahalle-sadeghieh-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Sadeghieh_Square_%D9%85%DB%8C%D8%AF%D8%A7%D9%86_%D8%B5%D8%A7%D8%AF%D9%82%DB%8C%D9%87_-_panoramio.jpg/1280px-Sadeghieh_Square_%D9%85%DB%8C%D8%AF%D8%A7%D9%86_%D8%B5%D8%A7%D8%AF%D9%82%DB%8C%D9%87_-_panoramio.jpg", "میدان صادقیه. عکس: Mahdi Kalhor، ویکی‌مدیا کامنز، CC BY 3.0"],
  ["mahalle-tohid-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Tunnel_de_Tohid%2C_T%C3%A9h%C3%A9ran.jpg/1280px-Tunnel_de_Tohid%2C_T%C3%A9h%C3%A9ran.jpg", "تونل توحید. عکس: ZarlokX، ویکی‌مدیا کامنز، CC BY-SA 4.0"],
  ["mahalle-piroozi-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Piroozi_Ave._-_panoramio.jpg/1280px-Piroozi_Ave._-_panoramio.jpg", "خیابان پیروزی. عکس: Ali Safdarian، ویکی‌مدیا کامنز، CC BY 3.0"],
  ["mahalle-amirabad-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/North_Amirabad_Road_is_not_dead_end_now_-_panoramio.jpg/1280px-North_Amirabad_Road_is_not_dead_end_now_-_panoramio.jpg", "نمایی از امیرآباد شمالی. عکس: Behrooz Rezvani، ویکی‌مدیا کامنز، CC BY 3.0"],
  ["mahalle-kan-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Kan_River_and_Hemmat_Expressway_in_Tehran_1.jpg/1280px-Kan_River_and_Hemmat_Expressway_in_Tehran_1.jpg", "رودخانه‌ی کن و بزرگراه همت. عکس: Orijentolog، ویکی‌مدیا کامنز، CC BY-SA 4.0"],
  ["mahalle-fereshteh-tehran", "https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Fereshteh_Street.jpg/1280px-Fereshteh_Street.jpg", "خیابان فرشته. عکس: Kasir، ویکی‌مدیا کامنز، CC BY-SA 4.0"]
];

async function main() {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI not set');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const col = mongoose.connection.collection('articles');
  for (const [slug, url, caption] of PHOTOS) {
    const a = await col.findOne({ slug }, { projection: { content: 1 } });
    if (!a) { console.log('missing article:', slug); continue; }
    if (a.content.some((b) => b.type === 'image')) { console.log('has image, skipped:', slug); continue; }
    const at = a.content.findIndex((b) => b.type === 'paragraph');
    const content = [...a.content];
    content.splice(at + 1, 0, { type: 'image', url, caption });
    await col.updateOne({ slug }, { $set: { content } });
    console.log('photo added:', slug);
  }
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
