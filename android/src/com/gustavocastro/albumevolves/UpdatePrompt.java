package com.gustavocastro.albumevolves.beta;

import android.app.*;
import android.view.*;
import android.widget.*;
import android.graphics.*;
import android.graphics.drawable.*;
import android.content.res.ColorStateList;

final class UpdatePrompt extends Dialog {
    private final Activity host;
    private final LinearLayout body;
    private final TextView title;
    private ProgressBar bar;
    private TextView percent;
    private static final int WHITE=0xfff6f5ff, MUTED=0xffbebdce, LILAC=0xffbba7ff;
    private int dp(int x){return Math.round(x*host.getResources().getDisplayMetrics().density);}
    private GradientDrawable shape(int color,int radius){
        GradientDrawable g=new GradientDrawable();
        g.setColor(color);g.setCornerRadius(dp(radius));return g;
    }
    private void add(View view,int margin){
        LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);
        p.topMargin=dp(margin);body.addView(view,p);
    }
    private TextView label(String value,int size,int color,int margin){
        TextView t=new TextView(host);
        t.setText(value);t.setTextSize(size);t.setTextColor(color);
        t.setLineSpacing(dp(2),1);t.setIncludeFontPadding(false);
        add(t,margin);return t;
    }
    UpdatePrompt(Activity a,String version,String heading){
        super(a,android.R.style.Theme_Material_Dialog_NoActionBar);
        host=a;
        getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        getWindow().setDimAmount(.70f);
        body=new LinearLayout(a);body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(dp(22),dp(24),dp(22),dp(12));
        ScrollView scroll=new ScrollView(a);
        GradientDrawable bg=shape(0xff191923,24);
        bg.setStroke(dp(1),0xff343441);scroll.setBackground(bg);
        scroll.setClipToOutline(true);scroll.addView(body);
        setContentView(scroll);
        TextView tag=label("POKEAPP   /   "+version,12,LILAC,0);
        tag.setLetterSpacing(.10f);tag.setTypeface(Typeface.DEFAULT_BOLD);
        title=label(heading,23,WHITE,12);title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        setTitle(heading);
    }
    @Override protected void onStart(){
        super.onStart();
        int width=host.getResources().getConfiguration().screenWidthDp;
        getWindow().setLayout(dp(Math.min(396,width-36)),WindowManager.LayoutParams.WRAP_CONTENT);
    }
    private void action(String text,boolean main,final Runnable callback){
        Button b=new Button(host);b.setAllCaps(false);b.setText(text);b.setTextSize(15);
        b.setTextColor(main?0xff181329:MUTED);b.setMinHeight(dp(50));
        b.setStateListAnimator(null);b.setPadding(dp(10),dp(10),dp(10),dp(10));
        b.setBackground(new RippleDrawable(ColorStateList.valueOf(0x33ffffff),
            shape(main?LILAC:Color.TRANSPARENT,15),shape(WHITE,15)));
        b.setOnClickListener(new View.OnClickListener(){public void onClick(View v){
            dismiss();if(callback!=null)callback.run();
        }});
        add(b,main?22:4);
    }
    static String summary(String notes){
        StringBuilder out=new StringBuilder();
        for(String raw:notes.split("\n")){
            String line=raw.trim();
            if(line.isEmpty()||line.startsWith("#"))continue;
            line=line.replaceFirst("^[-*•] +","").replace("**","");
            if(out.length()>0)out.append("\n\n");
            out.append(line);
        }
        return out.length()==0?"Uma nova versão do Pokeapp está pronta para baixar.":out.toString();
    }
    void offer(String notes,long bytes,Runnable yes){
        TextView detail=label(summary(notes),15,MUTED,16);
        detail.setMaxHeight(dp(168));
        detail.setVerticalScrollBarEnabled(true);
        detail.setMovementMethod(android.text.method.ScrollingMovementMethod.getInstance());
        detail.setOnTouchListener(new View.OnTouchListener(){public boolean onTouch(View v,MotionEvent e){
            if(v.canScrollVertically(1)||v.canScrollVertically(-1))
                v.getParent().requestDisallowInterceptTouchEvent(e.getActionMasked()!=MotionEvent.ACTION_UP);
            return false;
        }});
        label("O Android vai pedir sua confirmação para instalar.",13,MUTED,18);
        action("Atualizar  ·  "+android.text.format.Formatter.formatShortFileSize(host,bytes),true,yes);
        action("Mais tarde",false,null);show();
    }
    void permission(Runnable yes,Runnable no){
        setCancelable(false);
        label("Nos ajustes do Android, permita a instalação pelo Pokeapp. Depois, volte para confirmar.",15,MUTED,14);
        action("Abrir ajustes",true,yes);action("Cancelar",false,no);show();
    }
    void downloading(Runnable cancel){
        setCancelable(false);
        bar=new ProgressBar(host,null,android.R.attr.progressBarStyleHorizontal);
        bar.setProgressTintList(ColorStateList.valueOf(LILAC));
        bar.setProgressBackgroundTintList(ColorStateList.valueOf(0xff373745));
        bar.setMax(100);add(bar,20);
        percent=label("0%",15,LILAC,6);percent.setGravity(Gravity.END);
        action("Cancelar download",false,cancel);show();
    }
    void update(int value){
        bar.setProgress(value);percent.setText(value+"%");
        if(value==100)title.setText("Verificando assinatura…");
    }
}
