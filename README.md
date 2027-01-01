[![CI](https://github.com/shekoom484-bit/hijri-umalqura/actions/workflows/ci.yml/badge.svg)](https://github.com/shekoom484-bit/hijri-umalqura/actions/workflows/ci.yml)

# hijri-umalqura — التقويم الهجري (أم القرى) في الاتجاهين

**English summary:** Umm al-Qura Hijri ↔ Gregorian conversion, the calendar Saudi Arabia actually uses. Two-way conversion, Arabic month names, month length read from the calendar data instead of a formula, and formatting in Arabic-Indic or Latin digits. No dependencies; it uses the `islamic-umalqura` calendar that ships with the runtime's ICU, so the data is the official one, not an arithmetic approximation. 10 tests, including a 400-day round trip.

**أداة مباشرة في المتصفح:** https://shekoom484-bit.github.io/hijri-umalqura/

![الأداة](docs/screenshots/tool.png)

الهاتف: <img src="docs/screenshots/tool-phone.png" alt="الأداة على الهاتف" width="300">

---

## ليه الأداة دي

التقويم الهجري مش حساب حسابي: طول الشهر بيتحدد من بيانات تقويم أم القرى نفسه، والفرق بين تقويم حسابي وتقويم أم القرى ممكن يوصل يوم كامل. وأي فرق يوم في تاريخ فاتورة أو عقد أو موعد رسمي مش تفصيلة.

المكتبة دي بتقرأ من تقويم `islamic-umalqura` الموجود في ICU (اللي جوه Node والمتصفحات)، يعني نفس البيانات الرسمية، ومش بتعيد اختراع جدول شهور.

- تحويل في الاتجاهين، والتاريخ الراجع بيومه الصح.
- طول الشهر (٢٩ أو ٣٠) مقروء من البيانات، مش مفترض.
- أسماء الشهور العربية كاملة، وتنسيق «٢١ رجب ١٤٤٨ هـ» أو بالأرقام اللاتينية.
- المنطقة الزمنية جزء من التحويل، والافتراضي الرياض.

## التركيب

```bash
npm install hijri-umalqura
```

## الاستخدام

```ts
import { toHijri, toGregorian, formatHijri, daysInMonth, monthName } from 'hijri-umalqura';

toHijri(new Date('2026-12-30T12:00:00Z'));
// { year: 1448, month: 7, day: 21 }

formatHijri(new Date('2026-12-30T12:00:00Z'));
// ٢١ رجب ١٤٤٨ هـ

formatHijri(new Date('2026-12-30T12:00:00Z'), { numerals: 'latin' });
// 21 رجب 1448 هـ

toGregorian({ year: 1448, month: 7, day: 21 }).toISOString().slice(0, 10);
// 2026-12-30

daysInMonth(1448, 7); // 30
monthName(7);         // رجب
```

## الواجهة

| الدالة | الوظيفة |
| --- | --- |
| `toHijri(date, timeZone?)` | لحظة ← تاريخ هجري |
| `toGregorian(hijri, timeZone?)` | تاريخ هجري ← `Date` عند منتصف نهار اليوم الميلادي (UTC) |
| `toGregorianParts(hijri)` | نفس التحويل كأجزاء `{year, month, day}` |
| `formatHijri(date, options)` | «٢١ رجب ١٤٤٨ هـ»، بأرقام عربية أو لاتينية |
| `daysInMonth(year, month)` | ٢٩ أو ٣٠ من بيانات التقويم |
| `monthName(month)` / `MONTH_NAMES` | أسماء الشهور العربية |
| `today(timeZone?)` | تاريخ اليوم الهجري |

## القرارات

1. **البيانات من ICU مش من معادلة.** التقويم الحسابي (الكويتي/الجدولي) بيختلف عن أم القرى في بعض الشهور. استخدام `islamic-umalqura` معناه إن الأرقام هي الرسمية.
2. **التحويل العكسي بالبحث، مش بمعادلة.** بعد تقدير أولي، المكتبة بتقارن وتعدّل يوم بيوم لحد ما تطابق. ده أبطأ بميكروثانية، وأدق بفارق يوم كامل.
3. **التاريخ الراجع عند منتصف نهار UTC.** كده تنسيقه في أي منطقة زمنية (من -١١ إلى +١١) بيطلع نفس اليوم الميلادي، ومفيش انزياح يوم بسبب التوقيت.
4. **المنطقة الزمنية جزء من الواجهة.** «تاريخ اليوم» في الرياض غير «تاريخ اليوم» في لوس أنجلوس لنفس اللحظة، والفرق ده حقيقي ومش خطأ.
5. **بدون اعتماديات.** كلها `Intl` المدمجة، فالمكتبة بتشتغل في Node والمتصفح بنفس الكود.

## التحقق

- ١٠ اختبارات: تحويل عكسي لـ٤٠٠ يوم متتالي، أطوال الشهور، الأسماء، التنسيق، ورفض المدخلات الغلط.
- مقارنة بين ICU في Node وICU في Chrome على ١٢٠ تاريخاً: **صفر اختلاف**.
- مطابقة مع مصدر مستقل: ٣٠ ديسمبر ٢٠٢٦ = ٢١ رجب ١٤٤٨ هـ في تقويم أم القرى.

## حدود معروفة

- المدى المدعوم ١٣٠٠–١٦٠٠ هجري (وهو مدى بيانات أم القرى العملية).
- التقويم بيبدأ اليوم عند منتصف الليل المدني، مش عند المغرب؛ لو محتاج الحد الشرعي للتاريخ، ده قرار تطبيقك.
- البيانات جاية من ICU في بيئة التشغيل، فلو بيئة قديمة جداً عندها ICU مختصر (small-icu) ممكن التقويم مايكونش متاح. Node الحديث والمتصفحات الحديثة فيهم `full-icu`.

## ما بُني بمساعدة الذكاء الاصطناعي، وما يجب أن تشرحه بنفسك

الذكاء الاصطناعي كتب الكود الأولي والأداة والاختبارات. اللي لازم تشرحه:

- ليه التحويل العكسي محتاج بحث، وليه التقدير لوحده مش كفاية.
- ليه التاريخ الراجع ثابت عند منتصف نهار UTC.
- إيه الفرق بين التقويم الحسابي وأم القرى، وليه الفرق مهم في الفواتير.
- إيه اللي بيحصل لو بيئة التشغيل مفيهاش بيانات التقويم.

## الترخيص

MIT — انظر [LICENSE](LICENSE).
