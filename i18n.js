(() => {
  const params = new URLSearchParams(window.location.search);
  const paymentStatus = params.get("payment");

  if (paymentStatus === "success") {
    const language = (() => {
      try {
        const saved = localStorage.getItem("yogi-language") || "es";
        return ["es", "en", "ja"].includes(saved) ? saved : "es";
      } catch (_) {
        return "es";
      }
    })();

    const copy = {
      es: {
        verifying: "VERIFICANDO PAGO",
        checkingTitle: "Estamos comprobando tu pago",
        checkingBody: "Un momento, estamos consultando de forma segura a Stripe.",
        success: "PAGO COMPLETADO",
        successTitle: "¡Gracias por tu compra!",
        successLead: "Tu pago se ha verificado correctamente.",
        successBody: "Gracias por apoyar ヨギ SHOP. Hemos confirmado tu pago con Stripe.",
        failed: "PAGO NO VERIFICADO",
        failedTitle: "No hemos podido confirmar el pago",
        failedLead: "No mostraremos una compra como completada sin verificarla.",
        failedBody: "Si Stripe ya te ha cobrado, espera un momento y vuelve a comprobarlo. Si el problema continúa, contacta con nosotros.",
        button: "VOLVER A LA TIENDA",
        home: "VOLVER AL INICIO",
        note: "Puedes cerrar esta página cuando quieras."
      },
      en: {
        verifying: "VERIFYING PAYMENT",
        checkingTitle: "We're checking your payment",
        checkingBody: "Please wait while we securely check with Stripe.",
        success: "PAYMENT COMPLETED",
        successTitle: "Thank you for your purchase!",
        successLead: "Your payment has been verified.",
        successBody: "Thank you for supporting ヨギ SHOP. We have confirmed your payment with Stripe.",
        failed: "PAYMENT NOT VERIFIED",
        failedTitle: "We couldn't confirm your payment",
        failedLead: "We won't show a purchase as completed until it is verified.",
        failedBody: "If Stripe has already charged you, wait a moment and check again. If the problem continues, please contact us.",
        button: "BACK TO THE SHOP",
        home: "BACK TO HOME",
        note: "You can close this page whenever you're ready."
      },
      ja: {
        verifying: "お支払いを確認中",
        checkingTitle: "お支払いを確認しています",
        checkingBody: "Stripeに安全に確認しています。少々お待ちください。",
        success: "お支払い完了",
        successTitle: "ご購入ありがとうございます！",
        successLead: "お支払いが確認されました。",
        successBody: "ヨギ SHOPをご利用いただきありがとうございます。Stripeでお支払いを確認しました。",
        failed: "お支払い未確認",
        failedTitle: "お支払いを確認できませんでした",
        failedLead: "確認が取れるまで購入完了とは表示しません。",
        failedBody: "すでにStripeで請求されている場合は、少し待ってから再度ご確認ください。問題が続く場合はお問い合わせください。",
        button: "ショップに戻る",
        home: "ホームに戻る",
        note: "このページはいつでも閉じていただけます。"
      }
    };

    const t = copy[language];
    document.documentElement.lang = language;
    document.title = "ヨギ SHOP | " + t.verifying;

    function renderPaymentPage(state) {
      const verified = state === "success";
      const title = verified ? t.successTitle : state === "checking" ? t.checkingTitle : t.failedTitle;
      const lead = verified ? t.successLead : state === "checking" ? t.checkingBody : t.failedLead;
      const body = verified ? t.successBody : state === "checking" ? "" : t.failedBody;
      const status = verified ? t.success : state === "checking" ? t.verifying : t.failed;

      document.body.innerHTML = `
        <style>
          body.payment-page{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#123c55 0%,#071725 55%,#050d18 100%);color:#f4f8ff;font-family:Inter,Arial,sans-serif;display:grid;place-items:center;padding:24px;box-sizing:border-box}
          .payment-wrap{width:min(100%,620px);text-align:center}
          .payment-brand{font:800 19px Orbitron,Arial,sans-serif;letter-spacing:2px;color:#f4f8ff;margin-bottom:28px}
          .payment-brand span{color:#00eaff}
          .payment-card{padding:clamp(28px,6vw,54px) clamp(22px,5vw,48px);background:linear-gradient(145deg,#0b2638f2,#11182df2);border:1px solid #00eaff55;box-shadow:0 20px 70px #0008,0 0 35px #00eaff12}
          .payment-check{width:76px;height:76px;margin:0 auto 24px;border:2px solid #00eaff;border-radius:50%;display:grid;place-items:center;color:#00eaff;font-size:42px;box-shadow:0 0 28px #00eaff35}
          .payment-status{display:inline-block;padding:8px 13px;border:1px solid #00eaff66;color:#00eaff;font:700 10px Orbitron,Arial,sans-serif;letter-spacing:1.5px}
          .payment-card h1{font:800 clamp(24px,5vw,36px)/1.25 Orbitron,Arial,sans-serif;margin:22px 0 12px}
          .payment-lead{font-size:16px;font-weight:700;color:#fff;margin:0 0 12px}
          .payment-body{font-size:14px;line-height:1.8;color:#a9c0d0;margin:0 auto;max-width:460px}
          .payment-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:30px}
          .payment-button{display:inline-flex;justify-content:center;align-items:center;min-height:46px;padding:0 20px;text-decoration:none;font:800 10px Orbitron,Arial,sans-serif;letter-spacing:1px;box-sizing:border-box}
          .payment-primary{background:linear-gradient(100deg,#ff28c9,#8b45ff);color:white}
          .payment-secondary{border:1px solid #00eaff66;color:#00eaff}
          .payment-note{font-size:11px;color:#7895a8;margin:22px 0 0}
          @media(max-width:480px){.payment-actions{flex-direction:column}.payment-button{width:100%}}
        </style>
        <main class="payment-wrap">
          <div class="payment-brand">ヨギ<span>OFF</span></div>
          <section class="payment-card" aria-live="polite">
            <div class="payment-check" aria-hidden="true">${verified ? "✓" : state === "checking" ? "…" : "!"}</div>
            <div class="payment-status">${status}</div>
            <h1>${title}</h1>
            <p class="payment-lead">${lead}</p>
            <p class="payment-body">${body}</p>
            <div class="payment-actions">
              <a class="payment-button payment-primary" href="https://yoguioff.com/#shop">${t.button}</a>
              <a class="payment-button payment-secondary" href="./">${t.home}</a>
            </div>
          </section>
          <p class="payment-note">${t.note}</p>
        </main>`;
      document.body.className = "payment-page";
      document.title = "ヨギ SHOP | " + status;
    }

    renderPaymentPage("checking");

    const sessionId = params.get("session_id");
    if (!sessionId) {
      renderPaymentPage("failed");
      return;
    }

    fetch("https://yogi-shop-api.vyogui.workers.dev/verify-checkout-session?session_id=" + encodeURIComponent(sessionId), {
      method: "GET",
      cache: "no-store"
    })
      .then(async response => {
        const result = await response.json();
        if (!response.ok || result.success !== true || result.verified !== true) {
          throw new Error(result.error || "El pago todavía no está verificado");
        }
        renderPaymentPage("success");
      })
      .catch(error => {
        console.error("No se pudo verificar el pago con Stripe:", error);
        renderPaymentPage("failed");
      });

    return;
  }

  const translations = {
    es: {
      nav: ["INICIO","DIRECTOS","VÍDEOS","SHOP","COMUNIDAD"], cta:"Watch Live",
      heroEyebrow:"GAMING · STREAMING · COMUNIDAD", heroTitle:"BIENVENIDO A<br><span>MI UNIVERSO</span>",
      heroText:"Directos, gameplays y momentos épicos. Sígueme en tus plataformas favoritas y forma parte de la comunidad ヨギ.",
      heroLive:"ENTRAR AL DIRECTO ↗", heroVideos:"VER VÍDEOS", strip:["PLAY","CONNECT","REPEAT","ヨギ GAMING"],
      sectionEyebrow:"NO TE PIERDAS LA ACCIÓN", liveTitle:"LIVE <span>ZONE</span>", choose:"Elige dónde quieres verme jugar.",
      player:"LIVE PLAYER", placeholderTitle:"EL PRÓXIMO DIRECTO TE ESPERA", placeholderText:"El reproductor de tu canal aparecerá aquí.",
      join:"JOIN THE SESSION", asideTitle:"¡NOS VEMOS<br><span>EN EL CHAT!</span>", asideText:"Entra al canal, activa las notificaciones y acompáñame en la próxima partida.",
      visit:"VISITAR CANAL ↗", channel:"CANAL", platform:"PLATAFORMA", videoEyebrow:"ÚLTIMOS GAMEPLAYS Y MOMENTOS",
      videoTitle:"VIDEO <span>HUB</span>", youtube:"IR A YOUTUBE ↗", soon:"PRÓXIMAMENTE", sampleTitle:"TUS VÍDEOS APARECERÁN AQUÍ", sampleText:"Añade los ID de tus vídeos en config.js.",
      gameplay:"GAMEPLAY", matches:"PARTIDAS Y AVENTURAS", allContent:"Todo el contenido en un solo lugar.", highlights:"HIGHLIGHTS", best:"LOS MEJORES MOMENTOS", relive:"Revive los momentos más épicos.",
      communityEyebrow:"THE GAME IS BETTER WHEN PLAYED WITH OTHERS", communityTitle:"¿JUGAMOS<br><span>もう１戦？</span>", communityText:"Sígueme en redes sociales y únete a la comunidad ヨギ.",
      shippingTitle:"Envíos y entregas", shippingText:"Los pedidos tienen un plazo estimado de entrega de <strong>5 a 7 días laborables</strong> dentro de Japón.",
      back:"VOLVER ARRIBA ↑", menu:"Abrir menú", altBanner:"Banner ヨギ con estética gaming neón azul y rosa", altMascot:"Mascota ilustrada de ヨギ", altNani:"NANI, mascota de ヨギ",
      missing:"CONFIGURA TU CANAL DE", edit:"Edita config.js."
    },
    en: {
      nav:["HOME","LIVE","VIDEOS","SHOP","COMMUNITY"], cta:"Watch Live",
      heroEyebrow:"GAMING · STREAMING · COMMUNITY", heroTitle:"WELCOME TO<br><span>MY UNIVERSE</span>",
      heroText:"Live streams, gameplays, and epic moments. Follow me on your favorite platforms and become part of the ヨギ community.",
      heroLive:"JOIN THE LIVE ↗", heroVideos:"WATCH VIDEOS", strip:["PLAY","CONNECT","REPEAT","ヨギ GAMING"],
      sectionEyebrow:"DON'T MISS THE ACTION", liveTitle:"LIVE <span>ZONE</span>", choose:"Choose where you want to watch me play.",
      player:"LIVE PLAYER", placeholderTitle:"THE NEXT STREAM IS WAITING FOR YOU", placeholderText:"Your channel player will appear here.",
      join:"JOIN THE SESSION", asideTitle:"SEE YOU<br><span>IN THE CHAT!</span>", asideText:"Visit the channel, turn on notifications, and join me for the next game.",
      visit:"VISIT CHANNEL ↗", channel:"CHANNEL", platform:"PLATFORM", videoEyebrow:"LATEST GAMEPLAYS AND MOMENTS",
      videoTitle:"VIDEO <span>HUB</span>", youtube:"GO TO YOUTUBE ↗", soon:"COMING SOON", sampleTitle:"YOUR VIDEOS WILL APPEAR HERE", sampleText:"Add your video IDs in config.js.",
      gameplay:"GAMEPLAY", matches:"GAMES AND ADVENTURES", allContent:"All your content in one place.", highlights:"HIGHLIGHTS", best:"THE BEST MOMENTS", relive:"Relive the most epic moments.",
      communityEyebrow:"THE GAME IS BETTER WHEN PLAYED WITH OTHERS", communityTitle:"SHALL WE PLAY<br><span>ONE MORE?</span>", communityText:"Follow me on social media and join the ヨギ community.",
      shippingTitle:"Shipping and delivery", shippingText:"Orders have an estimated delivery time of <strong>5 to 7 business days</strong> within Japan.",
      back:"BACK TO TOP ↑", menu:"Open menu", altBanner:"ヨギ banner with blue and pink neon gaming aesthetic", altMascot:"ヨギ illustrated mascot", altNani:"NANI, ヨギ mascot",
      missing:"SET UP YOUR", edit:"Edit config.js."
    },
    ja: {
      nav:["ホーム","ライブ配信","動画","ショップ","コミュニティ"], cta:"ライブを見る",
      heroEyebrow:"ゲーム · 配信 · コミュニティ", heroTitle:"ヨギの<br><span>世界へようこそ</span>",
      heroText:"ライブ配信、ゲームプレイ、最高の瞬間。お気に入りのプラットフォームでフォローして、ヨギのコミュニティに参加しよう。",
      heroLive:"ライブを見る ↗", heroVideos:"動画を見る", strip:["PLAY","CONNECT","REPEAT","ヨギ GAMING"],
      sectionEyebrow:"最高の瞬間を見逃すな", liveTitle:"ライブ <span>ゾーン</span>", choose:"視聴するプラットフォームを選んでください。",
      player:"ライブプレイヤー", placeholderTitle:"次の配信で会いましょう", placeholderText:"ここにチャンネルのプレイヤーが表示されます。",
      join:"配信に参加", asideTitle:"チャットで<br><span>会いましょう！</span>", asideText:"チャンネルにアクセスして通知をオンにし、次のゲームに参加してください。",
      visit:"チャンネルを見る ↗", channel:"チャンネル", platform:"プラットフォーム", videoEyebrow:"最新のゲームプレイと名場面",
      videoTitle:"動画 <span>ハブ</span>", youtube:"YouTubeを見る ↗", soon:"近日公開", sampleTitle:"ここに動画が表示されます", sampleText:"config.js に動画 ID を追加してください。",
      gameplay:"ゲームプレイ", matches:"ゲームと冒険", allContent:"すべてのコンテンツをここに。", highlights:"ハイライト", best:"最高の瞬間", relive:"最高に熱い瞬間をもう一度。",
      communityEyebrow:"みんなで遊べば、もっと楽しい", communityTitle:"もう<br><span>１戦いこう？</span>", communityText:"SNSをフォローして、ヨギのコミュニティに参加しよう。",
      shippingTitle:"配送とお届け", shippingText:"日本国内のお届け目安は、注文処理後<strong>5〜7営業日</strong>です。",
      back:"トップへ戻る ↑", menu:"メニューを開く", altBanner:"青とピンクのネオンを使ったヨギのゲームバナー", altMascot:"ヨギのイラストマスコット", altNani:"ヨギのマスコット、ナニ",
      missing:"チャンネルを設定：", edit:"config.js を編集してください。"
    }
  };
  const $ = s => document.querySelector(s);
  const languageFlags = {
    es: '<svg viewBox="0 0 30 20" role="img" aria-label="España"><rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/></svg>',
    ja: '<svg viewBox="0 0 30 20" role="img" aria-label="Japón"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/></svg>',
    en: '<svg viewBox="0 0 30 20" role="img" aria-label="Reino Unido"><rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="5"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="2"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="8"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="4"/></svg>'
  };
  function updateLanguageFlag(lang) {
    const flag = $("#language-flag");
    if (flag) flag.innerHTML = languageFlags[lang] || languageFlags.es;
    Object.keys(languageFlags).forEach(code => {
      const optionFlag = $("#language-option-flag-" + code);
      if (optionFlag) optionFlag.innerHTML = languageFlags[code];
      const option = document.querySelector('.language-option[data-language="' + code + '"]');
      if (option) option.setAttribute("aria-selected", code === lang ? "true" : "false");
    });
    const currentLabel = $("#language-current-label");
    if (currentLabel) currentLabel.textContent = lang === "ja" ? "日本語" : lang.toUpperCase();
  }
  function apply(lang) {
    updateLanguageFlag(lang);
    const t = translations[lang] || translations.es;
    document.documentElement.lang = lang;
    const nav = document.querySelectorAll(".nav a");
    nav.forEach((el,i) => {
      if (el.classList.contains("shop-nav-link")) {
        const label = el.querySelector("span");
        if (label) label.textContent = t.nav[i];
      } else {
        el.textContent = t.nav[i];
      }
    });
    $(".header-cta").innerHTML = t.cta + " <b>↗</b>";
    $(".hero-copy .eyebrow").innerHTML = '<span class="live-dot"></span> ' + t.heroEyebrow;
    $(".hero-copy h1").innerHTML = t.heroTitle;
    $(".hero-copy>p:not(.eyebrow)").textContent = t.heroText;
    const actions = $(".hero-copy .actions").children;
    actions[0].textContent=t.heroLive; actions[1].textContent=t.heroVideos;
    $(".hero-strip").innerHTML=t.strip.map((x,i)=>i?'<i>✦</i><span>'+x+'</span>':'<span>'+x+'</span>').join("");
    $(".section-heading .eyebrow").textContent=t.sectionEyebrow;
    $("#directos .section-heading h2").innerHTML=t.liveTitle;
    $("#directos .section-heading>p").textContent=t.choose;
    $(".player-top span:first-child").innerHTML='<i class="live-dot"></i> '+t.player;
    $(".stream-aside .eyebrow").textContent=t.join;
    $(".stream-aside h3").innerHTML=t.asideTitle;
    $(".stream-aside>p:not(.eyebrow)").textContent=t.asideText;
    $("#channel-link").textContent=t.visit;
    $(".channel-status span:first-child").textContent=t.channel;
    $(".channel-status span:nth-of-type(2)").textContent=t.platform;
    $("#videos .section-heading .eyebrow").textContent=t.videoEyebrow;
    $("#videos .section-heading h2").innerHTML=t.videoTitle;
    $("#youtube-link").textContent=t.youtube;
    const cards=document.querySelectorAll("#video-grid .video-card");
    if(!document.querySelector("#video-grid")?.dataset.autoLoaded) {
      if(!window.YOGI_CONFIG?.youtubeVideos?.length) {
        const info=cards[0]?.querySelector(".video-info");
        if(info){info.querySelector("small").textContent=t.soon;info.querySelector("h3").textContent=t.sampleTitle;info.querySelector("p").textContent=t.sampleText;}
        const second=cards[1]?.querySelector(".video-info");if(second){second.querySelector("small").textContent=t.gameplay;second.querySelector("h3").textContent=t.matches;second.querySelector("p").textContent=t.allContent;}
        const third=cards[2]?.querySelector(".video-info");if(third){third.querySelector("small").textContent=t.highlights;third.querySelector("h3").textContent=t.best;third.querySelector("p").textContent=t.relive;}
      } else cards.forEach((card,i)=>{const h=card.querySelector("h3");if(h)h.textContent=(lang==="ja"?"おすすめ動画 ":"FEATURED VIDEO ")+String(i+1).padStart(2,"0");});
    }
    const shopHeading=document.querySelector("#shop .section-heading .eyebrow"); if(shopHeading) shopHeading.textContent=lang==="ja"?"ヨギ公式グッズ":lang==="en"?"OFFICIAL MERCHANDISE":"MERCHANDISING OFICIAL";
    const shopTitle=document.querySelector("#shop .section-heading h2"); if(shopTitle) shopTitle.innerHTML="ヨギ <span>SHOP</span>";
    const shopDescription=document.querySelector("#shop .section-heading>p"); if(shopDescription) shopDescription.textContent=lang==="ja"?"コミュニティ限定アイテム。":lang==="en"?"Exclusive items for the community.":"Artículos exclusivos para la comunidad.";
    const shopIntro=document.querySelector(".shop-intro h3"); if(shopIntro) shopIntro.textContent=lang==="ja"?"ヨギの世界をいつもそばに":"TAKE THE ヨギ UNIVERSE WITH YOU";
    const shopIntroText=document.querySelector(".shop-intro p"); if(shopIntroText) shopIntroText.textContent=lang==="ja"?"コミュニティデザインのマグカップ、キーホルダー、ウェア、アクセサリー。":lang==="en"?"Mugs, keychains, apparel and accessories featuring community designs.":"Tazas, llaveros, ropa y accesorios con diseños de la comunidad."; 
    const filterLabels=lang==="ja"?["すべて","ウェア","マグカップ","キーホルダー","アクセサリー"]:lang==="en"?["ALL","APPAREL","MUGS","KEYCHAINS","ACCESSORIES"]:["TODOS","ROPA","TAZAS","LLAVEROS","ACCESORIOS"];
    document.querySelectorAll(".shop-filter").forEach((b,i)=>{if(filterLabels[i])b.textContent=filterLabels[i];});
    const shippingTitle=document.querySelector("#shipping-info-title"); if(shippingTitle) shippingTitle.textContent=t.shippingTitle;
    const shippingText=document.querySelector("#shipping-info-text"); if(shippingText) shippingText.innerHTML=t.shippingText;
    const shopNote=document.querySelector(".shop-note"); if(shopNote) shopNote.textContent=lang==="ja"?"BOOTHでショップを見る ↗":lang==="en"?"VISIT THE BOOTH SHOP ↗":"VISITAR TIENDA EN BOOTH ↗";
    $(".community-copy .eyebrow").textContent=t.communityEyebrow;
    $(".community h2").innerHTML=t.communityTitle;
    $(".community-copy>p:not(.eyebrow)").textContent=t.communityText;
    $(".site-footer>a:last-child").textContent=t.back;
    $(".menu-toggle").setAttribute("aria-label",t.menu);
    $(".hero-banner img").alt=t.altBanner;$(".mascot-card img").alt=t.altMascot;$(".community-avatar").alt=t.altNani;
    document.title="ヨギ | "+(lang==="ja"?"ゲーム・配信":lang==="en"?"Gaming & Streaming":"Gaming y Streaming");
    localStorage.setItem("yogi-language",lang);
    window.YOGI_LANG=lang;
    window.dispatchEvent(new CustomEvent("yogi-language-changed"));
  }
  const trigger=$("#language-trigger");
  const menu=$("#language-menu");
  function closeLanguageMenu() {
    menu.hidden = true;
    trigger.setAttribute("aria-expanded","false");
  }
  trigger.addEventListener("click", () => {
    const opening = menu.hidden;
    menu.hidden = !opening;
    trigger.setAttribute("aria-expanded", opening ? "true" : "false");
  });
  menu.querySelectorAll(".language-option").forEach(option => {
    option.addEventListener("click", () => {
      apply(option.dataset.language);
      closeLanguageMenu();
      trigger.focus();
    });
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".language-picker")) closeLanguageMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !menu.hidden) {
      closeLanguageMenu();
      trigger.focus();
    }
  });
  const saved=localStorage.getItem("yogi-language");
  const initial=translations[saved]?saved:"es";
  apply(initial);
})();