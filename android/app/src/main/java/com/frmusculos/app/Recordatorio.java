package com.frmusculos.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import java.util.Calendar;

/** Aviso diario a la hora elegida. Se vuelve a programar tras cada aviso, al reiniciar el móvil y al actualizar. */
public class Recordatorio extends BroadcastReceiver {
    static final String CANAL = "entrenar";

    static void guardar(Context c, String hora) {
        c.getSharedPreferences("aviso", 0).edit().putString("hora", hora == null ? "" : hora).apply();
        programar(c);
    }

    static void programar(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, Recordatorio.class).setAction("avisar"),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        String h = c.getSharedPreferences("aviso", 0).getString("hora", "");
        if (!h.matches("\\d{1,2}:\\d{2}")) return;
        String[] p = h.split(":");
        Calendar k = Calendar.getInstance();
        k.set(Calendar.HOUR_OF_DAY, Integer.parseInt(p[0]));
        k.set(Calendar.MINUTE, Integer.parseInt(p[1]));
        k.set(Calendar.SECOND, 0);
        if (k.getTimeInMillis() <= System.currentTimeMillis() + 1000) k.add(Calendar.DAY_OF_YEAR, 1);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, k.getTimeInMillis(), pi);
    }

    @Override public void onReceive(Context c, Intent i) {
        if ("avisar".equals(i.getAction())) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            nm.createNotificationChannel(new NotificationChannel(CANAL, "Recordatorio de entrenamiento", NotificationManager.IMPORTANCE_DEFAULT));
            PendingIntent abrir = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
            nm.notify(1, new Notification.Builder(c, CANAL).setSmallIcon(R.drawable.aviso).setColor(0xff2f5bff)
                    .setContentTitle("Hora de entrenar").setContentText("Tu sesión de hoy te espera.")
                    .setContentIntent(abrir).setAutoCancel(true).build());
        }
        programar(c);
    }
}
