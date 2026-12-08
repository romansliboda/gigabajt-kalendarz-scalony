package pl.gigabajt.kalendarz;

import android.webkit.WebView;
import androidx.webkit.*;
import com.google.mlkit.nl.translate.*;
import org.json.JSONObject;
import java.util.Collections;

public final class GBTranslator {
 public static void attach(WebView web) {
  if (!WebViewFeature.isFeatureSupported(
    WebViewFeature.WEB_MESSAGE_LISTENER)) return;

  WebViewCompat.addWebMessageListener(web,
   "GBTranslate",
   Collections.singleton("https://appassets.androidplatform.net"),
   (view,msg,origin,main,reply)->{
    if(!main)return;
    try {
     JSONObject q=new JSONObject(msg.getData());
     if ("language".equals(q.optString("op"))) {
      String lang=q.optString("lang");
      if (java.util.Arrays.asList("pl","en","de","fr","es","it","pt","nl","cs","sk","ro","hu","uk","lt","bg","ru").contains(lang))
       view.getContext().getSharedPreferences("gb_i18n_native",0).edit().putString("language",lang).apply();
      return;
     }
     String id=q.getString("id");
     String text=q.getString("text");
     String from=TranslateLanguage.fromLanguageTag(q.getString("from"));
     String to=TranslateLanguage.fromLanguageTag(q.getString("to"));
     if(from==null||to==null||text.length()>5000)
      throw new IllegalArgumentException("Invalid translation");

     if(from.equals(to)){
      send(reply,id,true,text);
      return;
     }

     Translator tr=Translation.getClient(
      new TranslatorOptions.Builder()
       .setSourceLanguage(from)
       .setTargetLanguage(to).build());

     com.google.android.gms.tasks.Task<String> task;
     if(q.optBoolean("download",false)){
      task=tr.downloadModelIfNeeded()
       .onSuccessTask(v->tr.translate(text));
     }else{
      task=tr.translate(text);
     }

     task.addOnCompleteListener(t->{
      try {
       send(reply,id,t.isSuccessful(),
        t.isSuccessful()?t.getResult():"Translation unavailable");
      }finally{tr.close();}
     });
    }catch(Exception e){
     send(reply,"",false,"Invalid request");
    }
   });
 }

 public static String localized(android.content.Context c,String pl,String en,String de,String fr) {
  String lang=c.getSharedPreferences("gb_i18n_native",0).getString("language","pl");
  switch(lang){case "en":return en;case "de":return de;case "fr":return fr;
   case "es": return pl.equals("Nie udało się otworzyć zapisu PDF")?"No se pudo abrir la exportación PDF":pl.equals("Błąd instalacji: ")?"Error de instalación: ":pl;
   case "it": return pl.equals("Nie udało się otworzyć zapisu PDF")?"Impossibile aprire l’esportazione PDF":pl.equals("Błąd instalacji: ")?"Errore di installazione: ":pl;
   case "pt": return pl.equals("Nie udało się otworzyć zapisu PDF")?"Não foi possível abrir a exportação PDF":pl.equals("Błąd instalacji: ")?"Erro de instalação: ":pl;
   case "nl": return pl.equals("Nie udało się otworzyć zapisu PDF")?"PDF-export kon niet worden geopend":pl.equals("Błąd instalacji: ")?"Installatiefout: ":pl;
   case "cs": return pl.equals("Nie udało się otworzyć zapisu PDF")?"Export PDF se nepodařilo otevřít":pl.equals("Błąd instalacji: ")?"Chyba instalace: ":pl;
   case "sk": return pl.equals("Nie udało się otworzyć zapisu PDF")?"Export PDF sa nepodarilo otvoriť":pl.equals("Błąd instalacji: ")?"Chyba inštalácie: ":pl;
   case "ro": return pl.equals("Nie udało się otworzyć zapisu PDF")?"Exportul PDF nu a putut fi deschis":pl.equals("Błąd instalacji: ")?"Eroare de instalare: ":pl;
   case "hu": return pl.equals("Nie udało się otworzyć zapisu PDF")?"A PDF-export nem nyitható meg":pl.equals("Błąd instalacji: ")?"Telepítési hiba: ":pl;
   case "uk": return pl.equals("Nie udało się otworzyć zapisu PDF")?"Не вдалося відкрити експорт PDF":pl.equals("Błąd instalacji: ")?"Помилка встановлення: ":pl;
   case "lt": return pl.equals("Nie udało się otworzyć zapisu PDF")?"Nepavyko atidaryti PDF eksporto":pl.equals("Błąd instalacji: ")?"Diegimo klaida: ":pl;
   case "bg": return pl.equals("Nie udało się otworzyć zapisu PDF")?"Неуспешно отваряне на експорта в PDF":pl.equals("Błąd instalacji: ")?"Грешка при инсталиране: ":pl;
   case "ru": return pl.equals("Nie udało się otworzyć zapisu PDF")?"Не удалось открыть экспорт PDF":pl.equals("Błąd instalacji: ")?"Ошибка установки: ":pl;
   default:return pl;}
 }

 private static void send(JavaScriptReplyProxy r,
  String id,boolean ok,String text){
  try{
   JSONObject j=new JSONObject();
   j.put("id",id);
   j.put("ok",ok);
   j.put("text",text);
   r.postMessage(j.toString());
  }catch(Exception ignored){}
 }
}
