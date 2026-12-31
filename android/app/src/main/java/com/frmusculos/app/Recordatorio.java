package com.frmusculos.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Calendar;
import java.util.Locale;

/**
 * Aviso los días elegidos, al empezar la franja horaria. Se vuelve a programar tras cada aviso, al reiniciar el móvil,
 * al actualizar la app y al cambiar la hora. La web indica hasta qué fecha no hace falta avisar porque ya se entrenó.
 */
public class Recordatorio extends BroadcastReceiver {
    static final String CANAL = "entrenar";

    static SharedPreferences datos(Context c) { return c.getSharedPreferences("aviso", 0); }

    /** dias: cifras de 0 (domingo) a 6; de y a: HH:MM, a puede estar vacía; libre: AAAA-MM-DD o vacía */
    static void guardar(Context c, boolean si, String dias, String de, String a, String libre) {
        datos(c).edit().putString("hora", si ? de : "").putString("dias", dias).putString("fin", a).putString("libre", libre).apply();
        if (!si || libre.compareTo(fecha(Calendar.getInstance())) >= 0) c.getSystemService(NotificationManager.class).cancel(1);
        programar(c);
    }

    static String fecha(Calendar k) {
        return String.format(Locale.ROOT, "%04d-%02d-%02d", k.get(Calendar.YEAR), k.get(Calendar.MONTH) + 1, k.get(Calendar.DAY_OF_MONTH));
    }

    static boolean toca(Context c, Calendar k) {
        SharedPreferences s = datos(c);
        return s.getString("dias", "0123456").indexOf('0' + k.get(Calendar.DAY_OF_WEEK) - 1) >= 0 && fecha(k).compareTo(s.getString("libre", "")) > 0;
    }

    /** el día k a la hora HH:MM, o null si la hora no es válida */
    static Calendar a(Calendar k, String h) {
        if (!h.matches("\\d{1,2}:\\d{2}")) return null;
        String[] p = h.split(":");
        Calendar r = (Calendar) k.clone();
        r.set(Calendar.HOUR_OF_DAY, Integer.parseInt(p[0]));
        r.set(Calendar.MINUTE, Integer.parseInt(p[1]));
        r.set(Calendar.SECOND, 0);
        r.set(Calendar.MILLISECOND, 0);
        return r;
    }

    static void programar(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, Recordatorio.class).setAction("avisar"),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        String hora = datos(c).getString("hora", "");
        Calendar dia = Calendar.getInstance();
        for (int i = 0; i < 15; i++, dia.add(Calendar.DAY_OF_YEAR, 1)) {
            Calendar k = a(dia, hora);
            if (k == null) return;
            if (k.getTimeInMillis() <= System.currentTimeMillis() + 1000 || !toca(c, k)) continue;
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, k.getTimeInMillis(), pi);
            return;
        }
    }

    /** el móvil estaba apagado al empezar la franja y todavía no ha terminado */
    static boolean pendiente(Context c, Calendar ahora) {
        Calendar de = a(ahora, datos(c).getString("hora", "")), fin = a(ahora, datos(c).getString("fin", ""));
        return de != null && fin != null && !ahora.before(de) && ahora.before(fin) && !fecha(ahora).equals(datos(c).getString("ultimo", ""));
    }

    static void avisar(Context c, Calendar hoy) {
        String de = datos(c).getString("hora", ""), fin = datos(c).getString("fin", "");
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CANAL, "Recordatorio de entrenamiento", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent abrir = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        nm.notify(1, new Notification.Builder(c, CANAL).setSmallIcon(R.drawable.aviso).setColor(0xff2f5bff)
                .setContentTitle("Hoy toca entrenar")
                .setContentText(fin.isEmpty() ? "Tu sesión de hoy te espera." : "Tu horario es de " + de + " a " + fin + ".")
                .setContentIntent(abrir).setAutoCancel(true).build());
        datos(c).edit().putString("ultimo", fecha(hoy)).apply();
    }

    @Override public void onReceive(Context c, Intent i) {
        Calendar hoy = Calendar.getInstance();
        boolean hora = "avisar".equals(i.getAction()), arranque = Intent.ACTION_BOOT_COMPLETED.equals(i.getAction());
        if (toca(c, hoy) && (hora || arranque && pendiente(c, hoy))) avisar(c, hoy);
        programar(c);
    }
}
