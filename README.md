# S3 Check

**Amazon S3 yükleme bildirimlerini dosya boyutu ve uzantısına göre sınıflandıran Node.js uygulaması.** AWS Lambda için bir işlev, AWS SAM şablonu ve yerel politika karşılaştırma aracı içerir.

[Lambda işlevi](src/index.js) · [SAM şablonu](template.yaml) · [Örnek rapor](example-report.json) · [12 test](check.test.js)

## Örnek senaryo

`incoming/` klasörüne gelen beş dosyadan hangileri kabul edilir? Aynı [olay kümesinde](sample.json) yalnızca boyut sınırını değiştirerek iki kuralı karşılaştırabilirsin.

| Sınır | Kabul | Fazla büyük | Boş | Desteklenmeyen uzantı |
| --- | ---: | ---: | ---: | ---: |
| 5 MiB | 2 | 1 | 1 | 1 |
| 6 MiB | 3 | 0 | 1 | 1 |

## Yerel demo

Node.js 22 veya 24 ile bu dizinde çalıştır. Ek paket gerekmez.

```powershell
node src/index.js
node --test check.test.js
```

Örnek sonuç

```json
{"accepted":2,"empty":1,"oversize":1,"unsupported":1,"invalid":0,"ignored":0}
```

Kendi olay dosyan için `node src/index.js olay.json` kullan. MAX_BYTES ortam değişkeni boyut sınırını bayt olarak belirler. Varsayılan 5.242.880 bayt.

## Tasarım

1. S3 ObjectCreated bildirimi Lambda işlevini tetikler.
2. İşlev anahtarın URL kodlamasını çözer. Klasör, boyut ve uzantıyı denetler.
3. Her kayıt tek kategoriye girer. Boş veya büyük dosya kontrolü uzantıdan önce gelir. İşlev sadece toplamları günlüğe yazar.

Bu işlem yüklemeyi engellemez. Nesne içeriğini okumaz, silmez veya taşımaz. Tekrarlanan bildirimler yeniden sayılabilir. Sonuçlar çağrı başınadır.

## AWS şablonu

template.yaml yerel demo için gerekli değildir. Şablon AWS ortamında denenmedi. SAM CLI bulunan bir ortamda ilk kontrol için `sam validate --lint` çalıştırılabilir. Canlı kaynak oluşturmak ücret doğurabilir.

[Örnek olay yapısı • AWS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/notification-content-structure.html)

## Politika karşılaştırma deneyi

Bir veri ekibi 6.000.000 bayt boyutunda JSON yüklemek istiyor. Üst sınırı değiştirmeden önce aynı olay kümesinde iki politikanın etkisini karşılaştır.

1. Terminalde `node compare.js sample.json 6291456` çalıştır. 5 MiB yerine 6 MiB uygulanırsa beşinci dosya uygun hale gelir. Kabul sayısı 2'den 3'e çıkar.
2. `node compare.js sample.json 3000` ile sınırı düşür. İkinci dosyanın durumu değişir. Boş dosya yine boş kategorisindedir.
3. `node compare.js sample.json 6291456 > comparison.json` ile raporu kaydet. Rapor dosya isimleri yerine sıra numarası kullanır. Örnek rapor example-report.json içinde.

Bu deney yereldir. AWS kaynaklarına veya mevcut kurallara yazmaz. Boyut sınırını yükseltmek içeriğin güvenli olduğunu göstermez.
