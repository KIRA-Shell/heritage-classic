# صور ثيم هيريتاج كلاسيك / Heritage Classic screenshots

ضع هنا لقطات الشاشة النهائية قبل رفعها إلى البوابة.

## المطلوب

أربع صور على الأقل، كل واحدة **1600 × 1200** بكسل، وبحجم **لا يتجاوز 200 كيلو بايت**:

| الملف | الصفحة |
| --- | --- |
| `01-home-ar.jpg` | الرئيسية `/ar` |
| `02-product-ar.jpg` | صفحة منتج |
| `03-category-ar.jpg` | تصنيف |
| `04-cart-ar.jpg` | السلة `/ar/cart` |

اختياري: لقطة جوال، ولقطة إنجليزية.

> البوابة ترفض أي صورة تتجاوز 200 كيلو بايت. صدّرها JPG بجودة 88 تقريباً؛
> هذا يحفظ وضوح النص ويبقي الحجم ضمن الحد.

## قبل الرفع

شغّل من جذر المشروع:

```powershell
Add-Type -AssemblyName System.Drawing
Get-ChildItem marketplace\screenshots\*.png, marketplace\screenshots\*.jpg |
  ForEach-Object {
    $img = [System.Drawing.Image]::FromFile($_.FullName)
    "{0}: {1}x{2} — {3:N0} KB" -f $_.Name, $img.Width, $img.Height, ($_.Length / 1KB)
    $img.Dispose()
  }
```

يجب أن تظهر كلها `1600x1200`، وألا يتجاوز أي ملف 200 كيلو بايت. راجع `marketplace/SCREENSHOTS.md` للتفاصيل.

> هذه الصور لا تُولَّد بالذكاء الاصطناعي؛ يجب أن تكون لقطات حقيقية من متجر المعاينة.
