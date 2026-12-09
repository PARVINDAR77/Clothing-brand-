/**
 * FASH – Le Boutique des Damme
 * Dynamic parting-rail boutique wardrobe + scroll-driven dressing choreography,
 * parallax engine, dynamic colour transitions, IntersectionObserver reveals,
 * active nav tracking, and missing-asset fallbacks.
 */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Utilities, Palette & Wardrobe Registry
     ------------------------------------------------------------------------ */
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (start, end, t) => start + (end - start) * t;
  const smoothstep = (t) => t * t * (3 - 2 * t);
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const quadBezier = (p0, p1, p2, t) => {
    const u = 1 - t;
    return u * u * p0 + 2 * u * t * p1 + t * t * p2;
  };

  const PALETTE = {
    tan: [189, 141, 96],     // #bd8d60 (enriched warm Parisian caramel-tan)
    tanWarm: [201, 154, 108],// #c99a6c (sunlit amber-tan Elegance entry)
    tanDeep: [152, 106, 66], // #986a42 (rich burnished cognac-bronze before herringbone footer)
    cream: [242, 231, 213],  // #f2e7d5 (luminous champagne-ivory cream)
  };

  const WARDROBE_ORDER = ['coat', 'dress', 'scarf', 'blazer'];

  /**
   * Pixel-calibrated garment registry:
   * - natW / natH: exact dimensions of each cutout PNG in /assets
   * - targetWidthFrac / targetTopFrac: exact landing proportions on the
   *   standardized 760x1040 model frame so each cloth lands dead-on her shoulders/neck.
   */
  const WARDROBE_ITEMS = {
    coat: {
      id: 'coat',
      name: 'Camel Trench Coat',
      heroSrc: 'assets/coat-hero.png',
      heroAsset: 'coat-hero.png',
      natW: 641,
      natH: 1090,
      targetWidthFrac: 0.615,
      targetTopFrac: 0.252,
      putonSrc: 'assets/model-coat-puton.png',
      putonAsset: 'model-coat-puton.png',
      wrapSrc: 'assets/model-coat-wrap.png',
      wrapAsset: 'model-coat-wrap.png',
      modelSrc: 'assets/model-coat.png',
      modelAsset: 'model-coat.png',
      modelAlt: 'Fashion model wearing the selected Camel Trench Coat',
    },
    dress: {
      id: 'dress',
      name: 'Ivory Silk Midi Dress',
      heroSrc: 'assets/dress-hero.png',
      heroAsset: 'dress-hero.png',
      natW: 228,
      natH: 474,
      targetWidthFrac: 0.54,
      targetTopFrac: 0.268,
      putonSrc: 'assets/model-dress-puton.png',
      putonAsset: 'model-dress-puton.png',
      wrapSrc: 'assets/model-dress-wrap.png',
      wrapAsset: 'model-dress-wrap.png',
      modelSrc: 'assets/model-dress.png',
      modelAsset: 'model-dress.png',
      modelAlt: 'Fashion model wearing the selected Ivory Silk Midi Dress',
    },
    scarf: {
      id: 'scarf',
      name: 'Camel Cashmere Scarf',
      heroSrc: 'assets/scarf-hero.png',
      heroAsset: 'scarf-hero.png',
      natW: 274,
      natH: 468,
      targetWidthFrac: 0.47,
      targetTopFrac: 0.254,
      putonSrc: 'assets/model-scarf-puton.png',
      putonAsset: 'model-scarf-puton.png',
      wrapSrc: 'assets/model-scarf-wrap.png',
      wrapAsset: 'model-scarf-wrap.png',
      modelSrc: 'assets/model-scarf.png',
      modelAsset: 'model-scarf.png',
      modelAlt: 'Fashion model wearing the selected Camel Cashmere Scarf over ivory knitwear',
    },
    blazer: {
      id: 'blazer',
      name: 'Tailored Cream Blazer',
      heroSrc: 'assets/blazer-hero.png',
      heroAsset: 'blazer-hero.png',
      natW: 324,
      natH: 464,
      targetWidthFrac: 0.59,
      targetTopFrac: 0.262,
      putonSrc: 'assets/model-blazer-puton.png',
      putonAsset: 'model-blazer-puton.png',
      wrapSrc: 'assets/model-blazer-wrap.png',
      wrapAsset: 'model-blazer-wrap.png',
      modelSrc: 'assets/model-blazer.png',
      modelAsset: 'model-blazer.png',
      modelAlt: 'Fashion model wearing the selected Tailored Cream Blazer',
    },
  };

  /**
   * Dynamic Outfit Edit 4-garment x 2-colour registry:
   * Clicking any corner card OR colour swatch swaps BOTH that card's floating
   * cutout PNG AND the pixel-registered model photo seamlessly with zero skin tinting.
   */
  const EDIT_LOOKS = {
    coat: {
      id: 'coat',
      name: 'Tailored Long Coat',
      defaultColor: 'camel',
      colors: {
        camel: {
          label: 'Warm Camel',
          cardSrc: 'assets/p-coat.png',
          cardAsset: 'p-coat.png',
          cardAlt: 'Tailored Long Coat in warm camel beige wool',
          modelSrc: 'assets/model-coat.png',
          modelAsset: 'model-coat.png',
          modelAlt: 'Fashion model wearing the Tailored Long Coat in Warm Camel',
        },
        espresso: {
          label: 'Deep Espresso',
          cardSrc: 'assets/p-coat-espresso.png',
          cardAsset: 'p-coat-espresso.png',
          cardAlt: 'Tailored Long Coat in deep espresso wool',
          modelSrc: 'assets/model-coat-espresso.png',
          modelAsset: 'model-coat-espresso.png',
          modelAlt: 'Fashion model wearing the Tailored Long Coat in Deep Espresso',
        },
      },
    },
    scarf: {
      id: 'scarf',
      name: 'Soft Knit Scarf',
      defaultColor: 'cream',
      colors: {
        cream: {
          label: 'Oatmeal Cream',
          cardSrc: 'assets/p-scarf.png',
          cardAsset: 'p-scarf.png',
          cardAlt: 'Soft Knit Scarf in oatmeal cream cashmere',
          modelSrc: 'assets/model-scarf-cream.png',
          modelAsset: 'model-scarf-cream.png',
          modelAlt: 'Fashion model wearing the Soft Knit Scarf in Oatmeal Cream',
        },
        sand: {
          label: 'Warm Sand',
          cardSrc: 'assets/p-scarf-sand.png',
          cardAsset: 'p-scarf-sand.png',
          cardAlt: 'Soft Knit Scarf in warm sand camel cashmere',
          modelSrc: 'assets/model-scarf.png',
          modelAsset: 'model-scarf.png',
          modelAlt: 'Fashion model wearing the Soft Knit Scarf in Warm Sand',
        },
      },
    },
    hoodie: {
      id: 'hoodie',
      name: 'Cropped Hoodie',
      defaultColor: 'ivory',
      colors: {
        ivory: {
          label: 'Soft Ivory',
          cardSrc: 'assets/p-hoodie.png',
          cardAsset: 'p-hoodie.png',
          cardAlt: 'Cropped Hoodie in soft ivory cotton fleece',
          modelSrc: 'assets/model-hoodie-ivory.png',
          modelAsset: 'model-hoodie-ivory.png',
          modelAlt: 'Fashion model wearing the Cropped Hoodie in Soft Ivory',
        },
        taupe: {
          label: 'Stone Taupe',
          cardSrc: 'assets/p-hoodie-taupe.png',
          cardAsset: 'p-hoodie-taupe.png',
          cardAlt: 'Cropped Hoodie in stone taupe cotton fleece',
          modelSrc: 'assets/model-hoodie-taupe.png',
          modelAsset: 'model-hoodie-taupe.png',
          modelAlt: 'Fashion model wearing the Cropped Hoodie in Stone Taupe',
        },
      },
    },
    denim: {
      id: 'denim',
      name: 'Denim Jacket',
      defaultColor: 'indigo',
      colors: {
        indigo: {
          label: 'Vintage Indigo',
          cardSrc: 'assets/p-denim.png',
          cardAsset: 'p-denim.png',
          cardAlt: 'Denim Jacket in vintage washed indigo',
          modelSrc: 'assets/model-denim-indigo.png',
          modelAsset: 'model-denim-indigo.png',
          modelAlt: 'Fashion model wearing the Denim Jacket in Vintage Indigo',
        },
        chambray: {
          label: 'Washed Chambray',
          cardSrc: 'assets/p-denim-chambray.png',
          cardAsset: 'p-denim-chambray.png',
          cardAlt: 'Denim Jacket in light washed chambray blue',
          modelSrc: 'assets/model-denim-chambray.png',
          modelAsset: 'model-denim-chambray.png',
          modelAlt: 'Fashion model wearing the Denim Jacket in Washed Chambray',
        },
      },
    },
  };

  const selectedEditColors = {
    coat: 'camel',
    scarf: 'cream',
    hoodie: 'ivory',
    denim: 'indigo',
  };

  /**
   * Pixel-locked Seated Model Outfit Registry (874x1105, feet cleanly split for shoe overlays):
   * Automatically mirrors whichever cloth + colour the user selected in Hero OR Outfit Edit!
   */
  const SEATED_OUTFITS = {
    'coat-camel': {
      label: 'Camel Trench Coat',
      src: 'assets/seated-outfit-coat-camel.png',
      asset: 'seated-outfit-coat-camel.png',
      alt: 'Model seated in a cream armchair wearing the Camel Trench Coat and cream trousers',
    },
    'coat-espresso': {
      label: 'Tailored Long Coat · Deep Espresso',
      src: 'assets/seated-outfit-coat-espresso.png',
      asset: 'seated-outfit-coat-espresso.png',
      alt: 'Model seated in a cream armchair wearing the Deep Espresso Wool Trench Coat and cream trousers',
    },
    dress: {
      label: 'Ivory Silk Midi Dress',
      src: 'assets/seated-outfit-dress.png',
      asset: 'seated-outfit-dress.png',
      alt: 'Model seated in a cream armchair wearing the Ivory Pleated Silk Midi Dress',
    },
    'scarf-cream': {
      label: 'Soft Knit Scarf · Oatmeal Cream',
      src: 'assets/seated-outfit-scarf-cream.png',
      asset: 'seated-outfit-scarf-cream.png',
      alt: 'Model seated in a cream armchair wearing the Oatmeal Cream Knit Scarf and cream trousers',
    },
    'scarf-sand': {
      label: 'Soft Knit Scarf · Warm Sand',
      src: 'assets/seated-outfit-scarf-sand.png',
      asset: 'seated-outfit-scarf-sand.png',
      alt: 'Model seated in a cream armchair wearing the Warm Sand Cashmere Scarf and cream trousers',
    },
    blazer: {
      label: 'Tailored Cream Blazer',
      src: 'assets/seated-outfit-blazer.png',
      asset: 'seated-outfit-blazer.png',
      alt: 'Model seated in a cream armchair wearing the Tailored Cream Blazer and cream trousers',
    },
    'hoodie-ivory': {
      label: 'Cropped Hoodie · Soft Ivory',
      src: 'assets/seated-outfit-hoodie-ivory.png',
      asset: 'seated-outfit-hoodie-ivory.png',
      alt: 'Model seated in a cream armchair wearing the Soft Ivory Cropped Hoodie and cream trousers',
    },
    'hoodie-taupe': {
      label: 'Cropped Hoodie · Stone Taupe',
      src: 'assets/seated-outfit-hoodie-taupe.png',
      asset: 'seated-outfit-hoodie-taupe.png',
      alt: 'Model seated in a cream armchair wearing the Stone Taupe Cropped Hoodie and cream trousers',
    },
    'denim-indigo': {
      label: 'Denim Jacket · Vintage Indigo',
      src: 'assets/seated-outfit-denim-indigo.png',
      asset: 'seated-outfit-denim-indigo.png',
      alt: 'Model seated in a cream armchair wearing the Vintage Indigo Denim Jacket and cream trousers',
    },
    'denim-chambray': {
      label: 'Denim Jacket · Washed Chambray',
      src: 'assets/seated-outfit-denim-chambray.png',
      asset: 'seated-outfit-denim-chambray.png',
      alt: 'Model seated in a cream armchair wearing the Washed Chambray Denim Jacket and cream trousers',
    },
  };

  /**
   * Dynamic Shoes 4-style x 2-colour registry:
   * Clicking any shoe card OR colour swatch swaps BOTH that card's cutout AND both feet on the seated model!
   */
  const SHOE_LOOKS = {
    sandal: {
      id: 'sandal',
      name: 'Strappy Heeled Sandals',
      defaultColor: 'nude',
      colors: {
        nude: {
          label: 'Soft Nude',
          cardSrc: 'assets/s-sandal.png',
          cardAsset: 's-sandal.png',
          cardAlt: 'Strappy Heeled Sandals in soft nude leather',
          seatedSrc: 'assets/seated-shoe-sandal-nude.png',
          seatedAsset: 'seated-shoe-sandal-nude.png',
          seatedAlt: 'Strappy Heeled Sandals in Soft Nude worn by the seated model',
        },
        tan: {
          label: 'Champagne Tan',
          cardSrc: 'assets/s-sandal-tan.png',
          cardAsset: 's-sandal-tan.png',
          cardAlt: 'Strappy Heeled Sandals in champagne tan leather',
          seatedSrc: 'assets/seated-shoe-sandal-tan.png',
          seatedAsset: 'seated-shoe-sandal-tan.png',
          seatedAlt: 'Strappy Heeled Sandals in Champagne Tan worn by the seated model',
        },
      },
    },
    pump: {
      id: 'pump',
      name: 'Classic Nude Pumps',
      defaultColor: 'nude',
      colors: {
        nude: {
          label: 'Blush Nude',
          cardSrc: 'assets/s-pump.png',
          cardAsset: 's-pump.png',
          cardAlt: 'Classic Nude Pumps in glossy blush nude patent leather',
          seatedSrc: 'assets/seated-shoe-pump-nude.png',
          seatedAsset: 'seated-shoe-pump-nude.png',
          seatedAlt: 'Classic Nude Pumps in Blush Nude worn by the seated model',
        },
        noir: {
          label: 'Noir Espresso',
          cardSrc: 'assets/s-pump-noir.png',
          cardAsset: 's-pump-noir.png',
          cardAlt: 'Classic Nude Pumps in glossy noir espresso patent leather',
          seatedSrc: 'assets/seated-shoe-pump-noir.png',
          seatedAsset: 'seated-shoe-pump-noir.png',
          seatedAlt: 'Classic Nude Pumps in Noir Espresso worn by the seated model',
        },
      },
    },
    boot: {
      id: 'boot',
      name: 'Elegant Ankle Boots',
      defaultColor: 'camel',
      colors: {
        camel: {
          label: 'Camel Suede',
          cardSrc: 'assets/s-boot.png',
          cardAsset: 's-boot.png',
          cardAlt: 'Elegant Ankle Boots in warm camel suede',
          seatedSrc: 'assets/seated-shoe-boot-camel.png',
          seatedAsset: 'seated-shoe-boot-camel.png',
          seatedAlt: 'Elegant Ankle Boots in Camel Suede worn by the seated model',
        },
        taupe: {
          label: 'Warm Taupe',
          cardSrc: 'assets/s-boot-taupe.png',
          cardAsset: 's-boot-taupe.png',
          cardAlt: 'Elegant Ankle Boots in warm taupe suede',
          seatedSrc: 'assets/seated-shoe-boot-taupe.png',
          seatedAsset: 'seated-shoe-boot-taupe.png',
          seatedAlt: 'Elegant Ankle Boots in Warm Taupe worn by the seated model',
        },
      },
    },
    flat: {
      id: 'flat',
      name: 'Timeless Ballet Flats',
      defaultColor: 'ivory',
      colors: {
        ivory: {
          label: 'Ivory Leather',
          cardSrc: 'assets/s-flat.png',
          cardAsset: 's-flat.png',
          cardAlt: 'Timeless Ballet Flats in supple ivory cream leather',
          seatedSrc: 'assets/seated-shoe-flat-ivory.png',
          seatedAsset: 'seated-shoe-flat-ivory.png',
          seatedAlt: 'Timeless Ballet Flats in Ivory Leather worn by the seated model',
        },
        sandstone: {
          label: 'Sandstone',
          cardSrc: 'assets/s-flat-sandstone.png',
          cardAsset: 's-flat-sandstone.png',
          cardAlt: 'Timeless Ballet Flats in warm sandstone leather',
          seatedSrc: 'assets/seated-shoe-flat-sandstone.png',
          seatedAsset: 'seated-shoe-flat-sandstone.png',
          seatedAlt: 'Timeless Ballet Flats in Sandstone worn by the seated model',
        },
      },
    },
  };

  const selectedShoeColors = {
    sandal: 'nude',
    pump: 'nude',
    boot: 'camel',
    flat: 'ivory',
  };

  let activeSeatedOutfitKey = 'coat-camel';
  let activeShoeId = 'pump';
  let eleganceHasPutonSeq = true; // True for all 4 Hero outfits that have matching 45deg/18deg studio frames
  let seatedOutfitTimerId = null;
  let seatedShoeTimerId = null;

  let activeWardrobeId = 'coat';
  let activeEditGarmentId = 'coat';
  let editSwapAnim = null;     // { mode: 'drape'|'color', startTime, duration }
  let pinnedWardrobeId = '';   // Click-pinned open garment (stays open after mouse leaves rack)
  let hoveredWardrobeId = '';  // Live hovered garment on rail or dock (opens left -> front on hover!)
  let hoverLeaveTimerId = null;
  let isGarmentLifted = false;
  let liftOrigin = null;       // Captured exact screen rect { cx, cy, scale, rotY } on hanger lift-off
  let scrollGlide = null;      // Used ONLY for explicit START EXPLORING / Change Cloth clicks

  const mixRgb = (a, b, t) => {
    const k = clamp(t, 0, 1);
    const r = Math.round(lerp(a[0], b[0], k));
    const g = Math.round(lerp(a[1], b[1], k));
    const bl = Math.round(lerp(a[2], b[2], k));
    return `rgb(${r}, ${g}, ${bl})`;
  };

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;

  /* ------------------------------------------------------------------------
     2. DOM References
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));

  const introSection = document.getElementById('home');
  const introSticky = document.getElementById('introSticky');
  const heroStage = document.getElementById('heroStage');
  const heroBrand = document.getElementById('heroBrand');
  const heroExplore = document.getElementById('heroExplore');
  const heroWardrobe = document.getElementById('heroWardrobe');
  const wardrobeRail = document.getElementById('wardrobeRail');
  const rackHangers = Array.from(document.querySelectorAll('.rack-hanger'));
  const wardrobeTriggers = Array.from(document.querySelectorAll('[data-wardrobe]'));
  const wardrobeDockBtns = Array.from(document.querySelectorAll('.wardrobe-dock__btn'));
  const editStage = document.getElementById('editStage');
  const editModel = document.getElementById('editModel');
  const editModelStack = document.getElementById('editModelStack');
  const editModelBase = document.getElementById('editModelBase');
  const editModelPuton = document.getElementById('editModelPuton');
  const editModelWrap = document.getElementById('editModelWrap');
  const editModelPrev = document.getElementById('editModelPrev');
  const editModelDressed = document.getElementById('editModelDressed');
  const editWearingPill = document.getElementById('editWearingPill');
  const editWearingName = document.getElementById('editWearingName');
  const changeClothLink = document.querySelector('.edit-wearing-pill__switch');
  const flyingCloth = document.getElementById('flyingCloth');
  const flyingClothImg = document.getElementById('flyingClothImg');
  const editTags = Array.from(document.querySelectorAll('.edit-tag'));
  const tryonCards = Array.from(document.querySelectorAll('[data-tryon]'));

  const luxurySection = document.getElementById('luxury');
  const shoesSection = document.getElementById('shoes');
  const shoesModelOutfitPrev = document.getElementById('shoesModelOutfitPrev');
  const shoesModelOutfit = document.getElementById('shoesModelOutfit');
  const shoesModelShoePrev = document.getElementById('shoesModelShoePrev');
  const shoesModelShoe = document.getElementById('shoesModelShoe');
  const shoesOutfitLabel = document.getElementById('shoesOutfitLabel');
  const shoesFootwearLabel = document.getElementById('shoesFootwearLabel');
  const shoeCards = Array.from(document.querySelectorAll('.shoe-card[data-shoe]'));
  const eleganceSection = document.getElementById('style');
  const shopSection = document.getElementById('shop');
  const eleganceCopy = document.getElementById('eleganceCopy');
  const eleganceEyebrow = document.getElementById('eleganceEyebrow');
  const eleganceLetters = Array.from(document.querySelectorAll('.elegance-letter'));
  const eleganceGlow = document.getElementById('eleganceGlow');
  const eleganceBeam = document.getElementById('eleganceBeam');
  const eleganceVignette = document.getElementById('eleganceVignette');
  const eleganceCoat = document.getElementById('eleganceCoat');
  const eleganceCoatImg = document.getElementById('eleganceCoatImg');
  const eleganceDress = document.getElementById('eleganceDress');
  const eleganceModelBase = document.getElementById('eleganceModelBase');
  const eleganceModelPuton = document.getElementById('eleganceModelPuton');
  const eleganceModelWrap = document.getElementById('eleganceModelWrap');
  const eleganceModelDressed = document.getElementById('eleganceModelDressed');
  const scrollToTopBtn = document.getElementById('scrollToTopBtn');
  const footerRestyleBtn = document.getElementById('footerRestyleBtn');
  const footerOutfitName = document.getElementById('footerOutfitName');
  const footerShoeName = document.getElementById('footerShoeName');
  const atelierForm = document.getElementById('atelierForm');
  const atelierEmail = document.getElementById('atelierEmail');
  const atelierStatus = document.getElementById('atelierStatus');
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const swatchButtons = Array.from(document.querySelectorAll('.swatch-dot'));
  const flowParallaxItems = Array.from(
    document.querySelectorAll('[data-parallax]:not(.edit-tag)')
  );
  const preloadedImages = new Map();

  /* ------------------------------------------------------------------------
     3. Missing-Asset Dashed Placeholder Fallback
     ------------------------------------------------------------------------ */
  function createAssetPlaceholder(img) {
    if (!img || img.dataset.placeholderApplied === 'true') return;
    img.dataset.placeholderApplied = 'true';

    if (img.dataset.decorativeClone === 'true') {
      img.style.display = 'none';
      return;
    }

    const srcPath = img.getAttribute('src') || '';
    const fileName =
      img.dataset.asset ||
      srcPath.split('/').pop().split('?')[0] ||
      'missing-asset.png';

    const box = document.createElement('div');
    box.className = 'asset-placeholder';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', `Missing image placeholder: ${fileName}`);
    box.innerHTML = `
      <svg class="asset-placeholder__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <path d="m21 15-5-5L5 21"></path>
      </svg>
      <span class="asset-placeholder__name">${fileName}</span>
      <span class="asset-placeholder__hint">Asset Missing</span>
    `;

    img.replaceWith(box);
  }

  function initImageFallbacks() {
    document.addEventListener(
      'error',
      (event) => {
        if (event.target && event.target.tagName === 'IMG') {
          createAssetPlaceholder(event.target);
        }
      },
      true
    );

    const images = document.querySelectorAll('img');
    images.forEach((img) => {
      if (img.complete && img.naturalWidth === 0) {
        createAssetPlaceholder(img);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -6% 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Dynamic Parting-Rail Wardrobe Controls (ZERO Auto-Scroll on Cloth Click!)
     ------------------------------------------------------------------------ */
  function preloadImageUrl(src) {
    if (!src || preloadedImages.has(src)) return;
    const img = new Image();
    img.src = src;
    preloadedImages.set(src, img);
  }

  function preloadWardrobeAssets() {
    WARDROBE_ORDER.forEach((id) => {
      const item = WARDROBE_ITEMS[id];
      preloadImageUrl(item.heroSrc);
      preloadImageUrl(item.putonSrc);
      preloadImageUrl(item.wrapSrc);
      preloadImageUrl(item.modelSrc);
    });

    Object.values(EDIT_LOOKS).forEach((look) => {
      Object.values(look.colors).forEach((variant) => {
        preloadImageUrl(variant.cardSrc);
        preloadImageUrl(variant.modelSrc);
      });
    });

    // Defer seated outfit & shoe preloading slightly so above-the-fold Hero loads first
    window.setTimeout(() => {
      Object.values(SEATED_OUTFITS).forEach((outfit) => {
        preloadImageUrl(outfit.src);
      });
      Object.values(SHOE_LOOKS).forEach((shoe) => {
        Object.values(shoe.colors).forEach((variant) => {
          preloadImageUrl(variant.cardSrc);
          preloadImageUrl(variant.seatedSrc);
        });
      });
    }, 350);
  }

  function swapSeatedLayer(prevEl, nextEl, newSrc, newAsset, newAlt, animate, timerKey) {
    if (!nextEl || nextEl.dataset.asset === newAsset) return;

    const shouldFade = animate && !prefersReducedMotion && prevEl;
    if (shouldFade) {
      prevEl.src = nextEl.currentSrc || nextEl.getAttribute('src') || newSrc;
      prevEl.dataset.asset = nextEl.dataset.asset || newAsset;
      prevEl.style.opacity = '1';
      nextEl.classList.add('is-fading-in');
    }

    nextEl.src = newSrc;
    nextEl.dataset.asset = newAsset;
    if (newAlt) nextEl.alt = newAlt;
    delete nextEl.dataset.placeholderApplied;

    if (shouldFade) {
      // Force layout commit before smoothly fading new layer in over previous layer
      void nextEl.offsetWidth;
      window.requestAnimationFrame(() => {
        nextEl.classList.remove('is-fading-in');
      });

      const prevTimer = timerKey === 'outfit' ? seatedOutfitTimerId : seatedShoeTimerId;
      window.clearTimeout(prevTimer);
      const nextTimer = window.setTimeout(() => {
        prevEl.style.opacity = '0';
      }, 380);
      if (timerKey === 'outfit') seatedOutfitTimerId = nextTimer;
      else seatedShoeTimerId = nextTimer;
    } else if (prevEl) {
      prevEl.style.opacity = '0';
    }
  }

  /**
   * Syncs the seated armchair model in #shoes AND the Elegance assembly showcase in #style
   * to match whichever upper garment & colour was selected in Hero or Outfit Edit!
   */
  const ELEGANCE_OUTFIT_MAP = {
    'coat-camel': {
      flySrc: 'assets/coat-hero.png',
      flyAsset: 'coat-hero.png',
      putonSrc: 'assets/model-coat-puton.png',
      wrapSrc: 'assets/model-coat-wrap.png',
      modelSrc: 'assets/model-coat.png',
      modelAsset: 'model-coat.png',
      modelAlt: 'Poised fashion model dressed in timeless Camel Trench Coat',
    },
    'coat-espresso': {
      flySrc: 'assets/p-coat-espresso.png',
      flyAsset: 'p-coat-espresso.png',
      modelSrc: 'assets/model-coat-espresso.png',
      modelAsset: 'model-coat-espresso.png',
      modelAlt: 'Poised fashion model dressed in Deep Espresso Tailored Long Coat',
    },
    dress: {
      flySrc: 'assets/dress-hero.png',
      flyAsset: 'dress-hero.png',
      putonSrc: 'assets/model-dress-puton.png',
      wrapSrc: 'assets/model-dress-wrap.png',
      modelSrc: 'assets/model-dress.png',
      modelAsset: 'model-dress.png',
      modelAlt: 'Poised fashion model dressed in Ivory Silk Midi Dress',
    },
    'scarf-sand': {
      flySrc: 'assets/scarf-hero.png',
      flyAsset: 'scarf-hero.png',
      putonSrc: 'assets/model-scarf-puton.png',
      wrapSrc: 'assets/model-scarf-wrap.png',
      modelSrc: 'assets/model-scarf.png',
      modelAsset: 'model-scarf.png',
      modelAlt: 'Poised fashion model styled with Warm Sand Cashmere Scarf',
    },
    'scarf-cream': {
      flySrc: 'assets/p-scarf.png',
      flyAsset: 'p-scarf.png',
      modelSrc: 'assets/model-scarf-cream.png',
      modelAsset: 'model-scarf-cream.png',
      modelAlt: 'Poised fashion model styled with Oatmeal Cream Knit Scarf',
    },
    blazer: {
      flySrc: 'assets/blazer-hero.png',
      flyAsset: 'blazer-hero.png',
      putonSrc: 'assets/model-blazer-puton.png',
      wrapSrc: 'assets/model-blazer-wrap.png',
      modelSrc: 'assets/model-blazer.png',
      modelAsset: 'model-blazer.png',
      modelAlt: 'Poised fashion model dressed in Tailored Cream Blazer',
    },
    'hoodie-ivory': {
      flySrc: 'assets/p-hoodie.png',
      flyAsset: 'p-hoodie.png',
      modelSrc: 'assets/model-hoodie-ivory.png',
      modelAsset: 'model-hoodie-ivory.png',
      modelAlt: 'Poised fashion model dressed in Soft Ivory Cropped Hoodie',
    },
    'hoodie-taupe': {
      flySrc: 'assets/p-hoodie-taupe.png',
      flyAsset: 'p-hoodie-taupe.png',
      modelSrc: 'assets/model-hoodie-taupe.png',
      modelAsset: 'model-hoodie-taupe.png',
      modelAlt: 'Poised fashion model dressed in Stone Taupe Cropped Hoodie',
    },
    'denim-indigo': {
      flySrc: 'assets/p-denim.png',
      flyAsset: 'p-denim.png',
      modelSrc: 'assets/model-denim-indigo.png',
      modelAsset: 'model-denim-indigo.png',
      modelAlt: 'Poised fashion model dressed in Vintage Indigo Denim Jacket',
    },
    'denim-chambray': {
      flySrc: 'assets/p-denim-chambray.png',
      flyAsset: 'p-denim-chambray.png',
      modelSrc: 'assets/model-denim-chambray.png',
      modelAsset: 'model-denim-chambray.png',
      modelAlt: 'Poised fashion model dressed in Washed Chambray Denim Jacket',
    },
  };

  function syncEleganceOutfit(outfitKey) {
    const cfg = ELEGANCE_OUTFIT_MAP[outfitKey] || ELEGANCE_OUTFIT_MAP['coat-camel'];
    if (!cfg) return;

    eleganceHasPutonSeq = Boolean(cfg.putonSrc && cfg.wrapSrc);

    if (eleganceCoatImg) {
      eleganceCoatImg.src = cfg.flySrc;
      eleganceCoatImg.dataset.asset = cfg.flyAsset;
      delete eleganceCoatImg.dataset.placeholderApplied;
    }
    if (eleganceModelPuton && cfg.putonSrc) {
      eleganceModelPuton.src = cfg.putonSrc;
      delete eleganceModelPuton.dataset.placeholderApplied;
    }
    if (eleganceModelWrap && cfg.wrapSrc) {
      eleganceModelWrap.src = cfg.wrapSrc;
      delete eleganceModelWrap.dataset.placeholderApplied;
    }
    if (eleganceModelDressed) {
      eleganceModelDressed.src = cfg.modelSrc;
      eleganceModelDressed.alt = cfg.modelAlt;
      eleganceModelDressed.dataset.asset = cfg.modelAsset;
      delete eleganceModelDressed.dataset.placeholderApplied;
    }
  }

  function syncSeatedOutfit(outfitKey, { animate = true } = {}) {
    const outfit = SEATED_OUTFITS[outfitKey];
    if (!outfit) return;

    activeSeatedOutfitKey = outfitKey;
    if (shoesOutfitLabel) {
      shoesOutfitLabel.textContent = outfit.label;
    }
    if (footerOutfitName) {
      footerOutfitName.textContent = outfit.label;
    }

    swapSeatedLayer(
      shoesModelOutfitPrev,
      shoesModelOutfit,
      outfit.src,
      outfit.asset,
      outfit.alt,
      animate,
      'outfit'
    );

    syncEleganceOutfit(outfitKey);
  }

  /**
   * Dresses both feet of the seated model in #shoes in any of the 4 shoe styles + selected colour,
   * and updates the clicked shoe card's cutout image, active swatch dot, and highlight ring.
   */
  function wearShoeLook(shoeId, explicitColorKey = null, { animate = true } = {}) {
    const shoe = SHOE_LOOKS[shoeId];
    if (!shoe) return;

    const colorKey =
      explicitColorKey && shoe.colors[explicitColorKey]
        ? explicitColorKey
        : selectedShoeColors[shoeId] || shoe.defaultColor;
    const variant = shoe.colors[colorKey];
    if (!variant) return;

    selectedShoeColors[shoeId] = colorKey;
    activeShoeId = shoeId;

    // Sync active card ring, swatch dots, and floating shoe cutout image
    shoeCards.forEach((card) => {
      const isCurrent = card.dataset.shoe === shoeId;
      card.classList.toggle('is-wearing', isCurrent);
      if (!isCurrent) return;

      card.querySelectorAll('.swatch-dot[data-color]').forEach((dot) => {
        const isSelected = dot.dataset.color === colorKey;
        dot.classList.toggle('is-selected', isSelected);
        dot.setAttribute('aria-pressed', String(isSelected));
      });

      const imgEl = card.querySelector('.shoe-card__img');
      if (imgEl && imgEl.dataset.asset !== variant.cardAsset) {
        if (animate && !prefersReducedMotion) {
          imgEl.classList.add('is-color-switching');
          window.setTimeout(() => {
            imgEl.src = variant.cardSrc;
            imgEl.alt = variant.cardAlt;
            imgEl.dataset.asset = variant.cardAsset;
            delete imgEl.dataset.placeholderApplied;
            window.requestAnimationFrame(() => {
              imgEl.classList.remove('is-color-switching');
            });
          }, 90);
        } else {
          imgEl.src = variant.cardSrc;
          imgEl.alt = variant.cardAlt;
          imgEl.dataset.asset = variant.cardAsset;
          delete imgEl.dataset.placeholderApplied;
        }
      }
    });

    const shoeDisplayText = `${shoe.name} · ${variant.label}`;
    if (shoesFootwearLabel) {
      shoesFootwearLabel.textContent = shoeDisplayText;
    }
    if (footerShoeName) {
      footerShoeName.textContent = shoeDisplayText;
    }

    swapSeatedLayer(
      shoesModelShoePrev,
      shoesModelShoe,
      variant.seatedSrc,
      variant.seatedAsset,
      variant.seatedAlt,
      animate,
      'shoe'
    );
  }

  function clearEditSwapState() {
    editSwapAnim = null;
    if (editModelPrev) {
      editModelPrev.style.opacity = '0';
    }
  }

  function syncEditCardVisuals(garmentId, colorKey, { pulse = false } = {}) {
    const look = EDIT_LOOKS[garmentId];
    const variant = look?.colors[colorKey];
    if (!look || !variant) return;

    const card = tryonCards.find((el) => el.dataset.tryon === garmentId);
    if (!card) return;

    // Sync active swatch dots on this card
    card.querySelectorAll('.swatch-dot[data-color]').forEach((dot) => {
      const isSelected = dot.dataset.color === colorKey;
      dot.classList.toggle('is-selected', isSelected);
      dot.setAttribute('aria-pressed', String(isSelected));
    });

    // Swap floating product cutout PNG cleanly if colour changed
    const imgEl = card.querySelector('.edit-tag__img');
    if (imgEl && imgEl.dataset.asset !== variant.cardAsset) {
      if (pulse && !prefersReducedMotion) {
        imgEl.classList.add('is-color-switching');
        window.setTimeout(() => {
          imgEl.src = variant.cardSrc;
          imgEl.alt = variant.cardAlt;
          imgEl.dataset.asset = variant.cardAsset;
          delete imgEl.dataset.placeholderApplied;
          window.requestAnimationFrame(() => {
            imgEl.classList.remove('is-color-switching');
          });
        }, 90);
      } else {
        imgEl.src = variant.cardSrc;
        imgEl.alt = variant.cardAlt;
        imgEl.dataset.asset = variant.cardAsset;
        delete imgEl.dataset.placeholderApplied;
      }
    }
  }

  function syncEditWearingCards(garmentId) {
    activeEditGarmentId = garmentId || '';
    tryonCards.forEach((card) => {
      card.classList.toggle('is-wearing', Boolean(garmentId) && card.dataset.tryon === garmentId);
    });
  }

  /**
   * Dresses the centered Outfit Edit model in any of the 4 garments + selected colour:
   * - Updates that card's swatch state & floating product cutout image.
   * - Keeps the previous dressed look visible underneath (#editModelPrev) so the transition
   *   is silky (top-down feathered drape for garment switches, smooth crossfade for colour changes).
   * - Updates "Now Wearing" pill & active card highlight.
   */
  function wearEditLook(garmentId, explicitColorKey = null, { animate = true } = {}) {
    const look = EDIT_LOOKS[garmentId];
    if (!look) return;

    const colorKey =
      explicitColorKey && look.colors[explicitColorKey]
        ? explicitColorKey
        : selectedEditColors[garmentId] || look.defaultColor;
    const variant = look.colors[colorKey];
    if (!variant) return;

    const prevGarmentId = activeEditGarmentId;
    const prevModelAsset = editModelDressed ? editModelDressed.dataset.asset : '';
    const isSameModelAsset = prevModelAsset === variant.modelAsset;
    const isColorOnlySwitch = prevGarmentId === garmentId && !isSameModelAsset;

    selectedEditColors[garmentId] = colorKey;
    syncEditCardVisuals(garmentId, colorKey, { pulse: animate });
    syncEditWearingCards(garmentId);

    if (editModel) editModel.dataset.garment = garmentId;
    if (editWearingName) {
      editWearingName.textContent = `${look.name} · ${variant.label}`;
    }

    // Mirror the selected cloth & colour onto the seated model in the Shoes section below!
    const seatedKey = `${garmentId}-${colorKey}`;
    if (SEATED_OUTFITS[seatedKey]) {
      syncSeatedOutfit(seatedKey, { animate: false });
    }

    if (editModelDressed && !isSameModelAsset) {
      const shouldAnimateSwap = animate && !prefersReducedMotion;

      if (shouldAnimateSwap && editModelPrev) {
        editModelPrev.src = editModelDressed.currentSrc || editModelDressed.getAttribute('src') || variant.modelSrc;
        editModelPrev.dataset.asset = prevModelAsset || variant.modelAsset;
        editModelPrev.style.opacity = '1';
      }

      editModelDressed.src = variant.modelSrc;
      editModelDressed.alt = variant.modelAlt;
      editModelDressed.dataset.asset = variant.modelAsset;
      delete editModelDressed.dataset.placeholderApplied;

      if (shouldAnimateSwap) {
        editSwapAnim = {
          mode: isColorOnlySwitch ? 'color' : 'drape',
          startTime: performance.now(),
          duration: isColorOnlySwitch ? 340 : 460,
        };
      } else {
        clearEditSwapState();
      }
    }

    requestTick();
  }

  function cancelScrollGlide() {
    scrollGlide = null;
  }

  function startScrollGlide(targetY, durationMs = 1400) {
    const clampedTarget = Math.max(0, Math.round(targetY));
    if (prefersReducedMotion) {
      window.scrollTo({ top: clampedTarget, behavior: 'auto' });
      return;
    }
    scrollGlide = {
      from: window.scrollY,
      to: clampedTarget,
      startTime: performance.now(),
      duration: Math.max(durationMs, 1),
    };
    requestTick();
  }

  function getEditClimaxScrollY() {
    if (viewportW <= 860) {
      return runwayGeo.editStageTop;
    }
    return runwayGeo.top + runwayGeo.scrollSpan * 0.88;
  }

  function applyWardrobeSelection(id) {
    const item = WARDROBE_ITEMS[id];
    if (!item) return;

    activeWardrobeId = id;
    liftOrigin = null; // Re-capture live coordinates from this hanger on next scroll lift

    wardrobeTriggers.forEach((btn) => {
      const isSelected = btn.dataset.wardrobe === id;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-checked', String(isSelected));
    });

    if (editWearingName) editWearingName.textContent = item.name;
    if (editModel) editModel.dataset.garment = item.id;
    if (flyingCloth) flyingCloth.dataset.activeGarment = item.id;

    if (flyingClothImg) {
      flyingClothImg.src = item.heroSrc;
      flyingClothImg.width = item.natW;
      flyingClothImg.height = item.natH;
      flyingClothImg.dataset.asset = item.heroAsset;
      delete flyingClothImg.dataset.placeholderApplied;
    }

    if (editModelPuton) {
      editModelPuton.src = item.putonSrc;
      editModelPuton.dataset.asset = item.putonAsset;
      delete editModelPuton.dataset.placeholderApplied;
    }

    if (editModelWrap) {
      editModelWrap.src = item.wrapSrc;
      editModelWrap.dataset.asset = item.wrapAsset;
      delete editModelWrap.dataset.placeholderApplied;
    }

    if (editModelDressed) {
      editModelDressed.src = item.modelSrc;
      editModelDressed.alt = item.modelAlt;
      editModelDressed.dataset.asset = item.modelAsset;
      delete editModelDressed.dataset.placeholderApplied;
    }

    clearEditSwapState();

    // Sync Outfit Edit active card highlight & seated Shoes model outfit to match Hero selection!
    if (id === 'coat') {
      selectedEditColors.coat = 'camel';
      syncEditCardVisuals('coat', 'camel', { pulse: false });
      syncEditWearingCards('coat');
      syncSeatedOutfit('coat-camel', { animate: false });
    } else if (id === 'scarf') {
      selectedEditColors.scarf = 'sand';
      syncEditCardVisuals('scarf', 'sand', { pulse: false });
      syncEditWearingCards('scarf');
      syncSeatedOutfit('scarf-sand', { animate: false });
    } else if (id === 'dress') {
      syncEditWearingCards('');
      syncSeatedOutfit('dress', { animate: false });
    } else if (id === 'blazer') {
      syncEditWearingCards('');
      syncSeatedOutfit('blazer', { animate: false });
    } else {
      syncEditWearingCards('');
    }

    syncFlyingClothGeometry();
  }

  function getDisplayedOpenedId() {
    return hoveredWardrobeId || pinnedWardrobeId;
  }

  function syncOpenedRackUI() {
    const displayedId = getDisplayedOpenedId();
    liftOrigin = null;

    if (wardrobeRail) {
      wardrobeRail.dataset.opened = displayedId;
    }

    rackHangers.forEach((hanger) => {
      hanger.classList.toggle('is-opened', hanger.dataset.wardrobe === displayedId);
    });
  }

  function handleWardrobeHover(id) {
    if (!WARDROBE_ITEMS[id] || isGarmentLifted) return;
    window.clearTimeout(hoverLeaveTimerId);
    if (hoveredWardrobeId === id) return;

    hoveredWardrobeId = id;
    applyWardrobeSelection(id);
    syncOpenedRackUI();
    requestTick();
  }

  function handleWardrobeLeave() {
    window.clearTimeout(hoverLeaveTimerId);
    hoverLeaveTimerId = window.setTimeout(() => {
      hoveredWardrobeId = '';
      if (pinnedWardrobeId) {
        applyWardrobeSelection(pinnedWardrobeId);
      }
      syncOpenedRackUI();
      requestTick();
    }, 60);
  }

  /**
   * Clicking any garment on the live brass rail or dock:
   * - Pins/keeps that garment open (left -> front) even after moving the cursor away.
   * - Clicking the same already-pinned garment unpins it.
   * - Zero auto-scroll!
   */
  function handleWardrobeClick(id, { toggleRail = true } = {}) {
    if (!WARDROBE_ITEMS[id]) return;

    if (!toggleRail) {
      applyWardrobeSelection(id);
      requestTick();
      return;
    }

    if (pinnedWardrobeId === id) {
      pinnedWardrobeId = '';
      hoveredWardrobeId = '';
      syncOpenedRackUI();
      requestTick();
      return;
    }

    pinnedWardrobeId = id;
    applyWardrobeSelection(id);
    syncOpenedRackUI();
    requestTick();
  }

  function initControls() {
    preloadWardrobeAssets();

    window.addEventListener('wheel', cancelScrollGlide, { passive: true });
    window.addEventListener('touchstart', cancelScrollGlide, { passive: true });
    window.addEventListener('keydown', (event) => {
      if (
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(
          event.key
        )
      ) {
        cancelScrollGlide();
      } else if (
        event.key === 'Escape' &&
        (pinnedWardrobeId || hoveredWardrobeId) &&
        window.scrollY < viewportH * 0.4
      ) {
        pinnedWardrobeId = '';
        hoveredWardrobeId = '';
        syncOpenedRackUI();
      }
    });

    // Hover ANY garment on the live brass rail OR dock -> immediately parts rail & turns left -> front!
    wardrobeTriggers.forEach((btn) => {
      const id = btn.dataset.wardrobe;
      const matchingDock = wardrobeDockBtns.find((b) => b.dataset.wardrobe === id);

      btn.addEventListener('mouseenter', () => {
        if (matchingDock) matchingDock.classList.add('is-hovered');
        handleWardrobeHover(id);
      });

      btn.addEventListener('mouseleave', () => {
        if (matchingDock) matchingDock.classList.remove('is-hovered');
      });

      btn.addEventListener('click', () => {
        handleWardrobeClick(id, { toggleRail: true });
      });

      btn.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const idx = WARDROBE_ORDER.indexOf(id);
        const dir = event.key === 'ArrowRight' ? 1 : -1;
        const nextId =
          WARDROBE_ORDER[(idx + dir + WARDROBE_ORDER.length) % WARDROBE_ORDER.length];
        handleWardrobeClick(nextId, { toggleRail: true });

        const group = btn.closest('[role="radiogroup"]');
        const nextBtn = group?.querySelector(`[data-wardrobe="${nextId}"]`);
        if (nextBtn) nextBtn.focus();
      });
    });

    // Leaving the entire wardrobe wrapper glides back to resting left-angled gallery unless click-pinned
    if (heroWardrobe) {
      heroWardrobe.addEventListener('mouseleave', handleWardrobeLeave);
    }

    // "START EXPLORING" glides smoothly through the video sequence into Outfit Edit
    if (heroExplore) {
      heroExplore.addEventListener('click', (event) => {
        event.preventDefault();
        startScrollGlide(getEditClimaxScrollY(), viewportW <= 860 ? 700 : 1500);
      });
    }

    // "Change Cloth ↑" smoothly glides back up to the live wardrobe
    if (changeClothLink) {
      changeClothLink.addEventListener('click', (event) => {
        event.preventDefault();
        startScrollGlide(0, 1100);
      });
    }

    // Clicking ANY of the 4 Outfit Edit corner cards dresses the model live in that garment + active colour
    tryonCards.forEach((card) => {
      const garmentId = card.dataset.tryon;
      if (!garmentId || !EDIT_LOOKS[garmentId]) return;

      card.addEventListener('click', (event) => {
        if (event.target.closest('.swatch-dot')) return;
        wearEditLook(garmentId);
      });

      const pill = card.querySelector('.product-pill');
      if (pill) {
        pill.addEventListener('keydown', (event) => {
          if (event.target.closest('.swatch-dot')) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            wearEditLook(garmentId);
          }
        });
      }
    });

    // Clicking ANY of the 4 Shoe cards in #shoes dresses both feet of the seated model live
    shoeCards.forEach((card) => {
      const shoeId = card.dataset.shoe;
      if (!shoeId || !SHOE_LOOKS[shoeId]) return;

      card.addEventListener('click', (event) => {
        if (event.target.closest('.swatch-dot')) return;
        wearShoeLook(shoeId);
      });

      const pill = card.querySelector('.product-pill--shoe');
      if (pill) {
        pill.addEventListener('keydown', (event) => {
          if (event.target.closest('.swatch-dot')) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            wearShoeLook(shoeId);
          }
        });
      }
    });

    // Accessible colour swatch toggles inside Outfit Edit AND Shoes (live card + model recolor!)
    swatchButtons.forEach((btn) => {
      btn.addEventListener('click', (event) => {
        const tryonCard = btn.closest('.edit-tag__card[data-tryon]');
        const garmentId = tryonCard?.dataset.tryon;
        const colorKey = btn.dataset.color;

        if (garmentId && colorKey && EDIT_LOOKS[garmentId]?.colors[colorKey]) {
          event.stopPropagation();
          wearEditLook(garmentId, colorKey);
          return;
        }

        const shoeCard = btn.closest('.shoe-card[data-shoe]');
        const shoeId = shoeCard?.dataset.shoe;
        if (shoeId && colorKey && SHOE_LOOKS[shoeId]?.colors[colorKey]) {
          event.stopPropagation();
          wearShoeLook(shoeId, colorKey);
          return;
        }

        const group = btn.closest('.product-pill__swatches');
        if (!group) return;
        group.querySelectorAll('.swatch-dot').forEach((dot) => {
          const active = dot === btn;
          dot.classList.toggle('is-selected', active);
          dot.setAttribute('aria-pressed', String(active));
        });
      });
    });

    // Footer "It's Shopping Time!" & "Re-Style ↑" buttons scroll smoothly back to top
    [scrollToTopBtn, footerRestyleBtn].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        cancelScrollGlide();
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    // Private Atelier List newsletter invitation form (pure vanilla feedback, zero reload)
    if (atelierForm && atelierEmail && atelierStatus) {
      atelierForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const email = atelierEmail.value.trim();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          atelierStatus.textContent = 'Please enter a valid email address.';
          atelierEmail.focus();
          return;
        }
        atelierStatus.textContent = 'Invitation reserved — bienvenue à la Maison.';
        atelierEmail.value = '';
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Scroll-Driven Motion Engine (Single rAF Loop, Zero Layout Thrash)
     ------------------------------------------------------------------------ */
  let rafId = null;
  let needsTick = false;

  let viewportW = window.innerWidth;
  let viewportH = window.innerHeight;
  let sectionMetrics = [];
  let flowParallaxAnchors = [];

  const runwayGeo = {
    top: 0,
    height: 1,
    scrollSpan: 1,
    editStageTop: 0,
    editStageHeight: 1,
    stackCenterX: 0,
    stackTop: 0,
    stackW: 320,
    stackH: 438,
    clothW: 240,
    clothH: 400,
    targetX: 0,
    targetY: 0,
  };

  function syncFlyingClothGeometry() {
    const item = WARDROBE_ITEMS[activeWardrobeId] || WARDROBE_ITEMS.coat;
    const aspect = item.natH / item.natW;
    const targetW = Math.max(runwayGeo.stackW * item.targetWidthFrac, 120);
    const targetH = targetW * aspect;

    runwayGeo.clothW = targetW;
    runwayGeo.clothH = targetH;
    runwayGeo.targetX = runwayGeo.stackCenterX;
    runwayGeo.targetY =
      runwayGeo.stackTop + runwayGeo.stackH * item.targetTopFrac + targetH * 0.5;

    if (flyingCloth) {
      flyingCloth.style.width = `${targetW.toFixed(1)}px`;
    }
  }

  /**
   * Captures the exact live viewport rect of the active garment currently hanging
   * on the brass rail right as scroll lift-off begins, so #flyingCloth takes over
   * pixel-for-pixel from the real hanging garment (leaving its empty wooden hanger behind!).
   */
  function captureLiveLiftOrigin() {
    if (!introSticky) return null;
    const activeHanger = rackHangers.find((h) => h.dataset.wardrobe === activeWardrobeId);
    const imgEl = activeHanger?.querySelector('.rack-hanger__img');
    if (!imgEl) return null;

    const stickyRect = introSticky.getBoundingClientRect();
    const imgRect = imgEl.getBoundingClientRect();
    if (!imgRect.height) return null;

    return {
      cx: imgRect.left - stickyRect.left + imgRect.width * 0.5,
      cy: imgRect.top - stickyRect.top + imgRect.height * 0.5,
      scale: clamp(imgRect.height / Math.max(runwayGeo.clothH, 1), 0.28, 1.1),
      rotY: getDisplayedOpenedId() === activeWardrobeId ? 0 : 52,
    };
  }

  function setLiftedHangerState(lifted) {
    if (isGarmentLifted === lifted) return;
    isGarmentLifted = lifted;
    rackHangers.forEach((hanger) => {
      hanger.classList.toggle('is-lifted', lifted && hanger.dataset.wardrobe === activeWardrobeId);
    });
  }

  function measureLayout() {
    viewportW = window.innerWidth;
    viewportH = window.innerHeight;
    const scrollY = window.scrollY;
    const isDesktopRunway = viewportW > 860 && !prefersReducedMotion;
    liftOrigin = null;

    if (introSection && introSticky) {
      const introRect = introSection.getBoundingClientRect();
      runwayGeo.top = introRect.top + scrollY;
      runwayGeo.height = introRect.height;
      runwayGeo.scrollSpan = Math.max(introRect.height - viewportH, 1);

      if (editStage) {
        const esRect = editStage.getBoundingClientRect();
        runwayGeo.editStageTop = esRect.top + scrollY;
        runwayGeo.editStageHeight = esRect.height;
      }

      if (isDesktopRunway) {
        const prevModelTf = editModel ? editModel.style.transform : '';
        if (editModel) editModel.style.transform = '';

        const stickyRect = introSticky.getBoundingClientRect();
        if (editModelStack) {
          const mr = editModelStack.getBoundingClientRect();
          runwayGeo.stackW = mr.width;
          runwayGeo.stackH = mr.height;
          runwayGeo.stackCenterX = mr.left - stickyRect.left + mr.width * 0.5;
          runwayGeo.stackTop = mr.top - stickyRect.top;
        }

        if (editModel) editModel.style.transform = prevModelTf;
        syncFlyingClothGeometry();
      }
    }

    const editVirtualTop = isDesktopRunway
      ? runwayGeo.top + runwayGeo.scrollSpan * 0.52
      : runwayGeo.editStageTop;

    sectionMetrics = [];
    if (introSection) {
      sectionMetrics.push({
        id: 'home',
        theme: 'tan',
        top: runwayGeo.top,
        height: isDesktopRunway ? runwayGeo.scrollSpan * 0.52 : viewportH,
      });
      sectionMetrics.push({
        id: 'edit',
        theme: 'tan',
        top: editVirtualTop,
        height: isDesktopRunway ? runwayGeo.scrollSpan * 0.48 : runwayGeo.editStageHeight,
      });
    }

    [luxurySection, shoesSection, eleganceSection, shopSection].forEach((sec) => {
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      sectionMetrics.push({
        id: sec.id,
        theme: sec.dataset.theme || 'tan',
        top: rect.top + scrollY,
        height: rect.height,
      });
    });

    flowParallaxAnchors = flowParallaxItems.map((el) => {
      const prevTransform = el.style.transform;
      el.style.transform = '';
      const rect = el.getBoundingClientRect();
      el.style.transform = prevTransform;
      return {
        el,
        speed: parseFloat(el.dataset.speed) || 0,
        driftX: parseFloat(el.dataset.driftX) || 0,
        centerY: rect.top + scrollY + rect.height * 0.5,
      };
    });
  }

  function updateActiveNav(scrollY) {
    const focusPoint = scrollY + viewportH * 0.42;
    let activeId = sectionMetrics[0] ? sectionMetrics[0].id : 'home';

    for (let i = 0; i < sectionMetrics.length; i++) {
      const m = sectionMetrics[i];
      if (focusPoint >= m.top) {
        activeId = m.id;
      }
    }

    const docHeight = document.documentElement.scrollHeight;
    if (scrollY + viewportH >= docHeight - 40 && sectionMetrics.length) {
      activeId = sectionMetrics[sectionMetrics.length - 1].id;
    }

    navLinks.forEach((link) => {
      const isCurrent = link.dataset.section === activeId;
      link.classList.toggle('is-active', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateBackgroundTheme(scrollY) {
    if (!luxurySection || !shoesSection) return;

    const luxuryMetric = sectionMetrics.find((m) => m.id === 'luxury');
    const styleMetric = sectionMetrics.find((m) => m.id === 'style');
    if (!luxuryMetric || !styleMetric) return;

    const viewCenter = scrollY + viewportH * 0.5;
    const enterBlendSpan = viewportH * 0.85;
    const exitBlendSpan = viewportH * 0.72;

    // Smooth tan -> cream transition entering Luxury & staying clean luminous cream through Shoes
    const enterCream = smoothstep(
      clamp((viewCenter - (luxuryMetric.top - enterBlendSpan * 0.5)) / enterBlendSpan, 0, 1)
    );
    // Delay Shoes -> Elegance blend slightly so Shoes stays crisp cream until Elegance actually enters!
    const exitCream = smoothstep(
      clamp((viewCenter - (styleMetric.top - exitBlendSpan * 0.15)) / exitBlendSpan, 0, 1)
    );

    const creamWeight = clamp(enterCream - exitCream, 0, 1);

    // Inside Elegance, deepen the warm tan canvas smoothly from sunlit tan -> signature tan -> rich couture bronze
    const styleScrollable = Math.max(styleMetric.height - viewportH, viewportH * 0.6);
    const styleDepth = smoothstep(clamp((scrollY - styleMetric.top) / styleScrollable, 0, 1));

    const tanTone = [
      Math.round(lerp(PALETTE.tanWarm[0], PALETTE.tanDeep[0], styleDepth)),
      Math.round(lerp(PALETTE.tanWarm[1], PALETTE.tanDeep[1], styleDepth)),
      Math.round(lerp(PALETTE.tanWarm[2], PALETTE.tanDeep[2], styleDepth)),
    ];
    const activeTan = exitCream > 0.001
      ? [
          Math.round(lerp(PALETTE.tan[0], tanTone[0], exitCream)),
          Math.round(lerp(PALETTE.tan[1], tanTone[1], exitCream)),
          Math.round(lerp(PALETTE.tan[2], tanTone[2], exitCream)),
        ]
      : PALETTE.tan;

    root.style.setProperty('--bg-current', mixRgb(activeTan, PALETTE.cream, creamWeight));

    const sr = Math.round(lerp(16, 246, creamWeight));
    const sg = Math.round(lerp(11, 238, creamWeight));
    const sb = Math.round(lerp(8, 226, creamWeight));
    const sa = lerp(0.72, 0.80, creamWeight);
    root.style.setProperty('--nav-scrim', `rgba(${sr}, ${sg}, ${sb}, ${sa.toFixed(2)})`);
  }

  /**
   * Unified Dynamic Rail -> Empty-Hanger Lift -> Girl Wears Properly Choreography:
   * - At p < 0.008: Live 4-hanger rail is interactive; clicking parts neighbors & opens cloth.
   * - At p >= 0.008: Active cloth lifts cleanly off its wooden hanger (leaving empty wooden hanger
   *   on the brass rail!) and sweeps across crisp "FASH" (-22deg).
   * - p = 0.16 -> 0.32: Hero fades cleanly to 0 BEFORE model enters (p = 0.34 -> 0.50).
   * - p = 0.30 -> 0.55: Same single cloth arcs straight onto her shoulders (0deg).
   * - p = 0.50 -> 0.68: Smooth feathered melt into real worn outfit while base fades to 0.
   * - p = 0.68 -> 1.00: 4 Outfit Edit corner tags glide smoothly in with clamped opposing parallax.
   */
  function applyLiveEditSwapAnimation(now) {
    if (!editSwapAnim || !editModelDressed) return false;

    const rawT = clamp((now - editSwapAnim.startTime) / editSwapAnim.duration, 0, 1);
    const eased = smoothstep(rawT);

    if (editSwapAnim.mode === 'color') {
      // Silky colour crossfade over #editModelPrev so the garment shifts shade right on her body
      editModelDressed.style.setProperty('--fit-solid', '100%');
      editModelDressed.style.setProperty('--fit-fade', '100%');
      editModelDressed.style.opacity = eased.toFixed(3);
    } else {
      // Feathered top-down dressing drape over #editModelPrev so the new garment glides smoothly on
      const solidStop = clamp(eased * 124 - 24, 0, 100);
      const fadeStop = clamp(eased * 124 + 6, 0, 100);
      editModelDressed.style.setProperty('--fit-solid', `${solidStop.toFixed(1)}%`);
      editModelDressed.style.setProperty('--fit-fade', `${fadeStop.toFixed(1)}%`);
      editModelDressed.style.opacity = clamp(eased * 2.2, 0, 1).toFixed(3);
    }

    if (editModelPrev) {
      editModelPrev.style.opacity = (rawT < 1 ? 1 : 0).toFixed(3);
    }

    if (rawT >= 1) {
      clearEditSwapState();
      return false;
    }
    return true;
  }

  function updateIntroRunway(scrollY, now = performance.now()) {
    if (!introSection) return;

    if (viewportW <= 860) {
      setLiftedHangerState(false);
      clearDesktopRunwayStyles();
      if (editModelDressed && editModelBase) {
        const entryStart = runwayGeo.editStageTop - viewportH * 0.65;
        const mobileProgress = clamp((scrollY - entryStart) / Math.max(viewportH * 0.45, 1), 0, 1);
        const fitT = smoothstep(mobileProgress);
        if (editSwapAnim && fitT >= 0.55) {
          applyLiveEditSwapAnimation(now);
        } else {
          if (fitT < 0.55) clearEditSwapState();
          const solidStop = clamp(fitT * 128 - 28, 0, 100);
          const fadeStop = clamp(fitT * 128 + 4, 0, 100);
          editModelDressed.style.opacity = clamp(fitT * 2.4, 0, 1).toFixed(3);
          editModelDressed.style.setProperty('--fit-solid', `${solidStop.toFixed(1)}%`);
          editModelDressed.style.setProperty('--fit-fade', `${fadeStop.toFixed(1)}%`);
        }
        editModelBase.style.opacity = (1 - smoothstep(clamp((fitT - 0.3) / 0.48, 0, 1))).toFixed(3);
      }
      return;
    }

    const p = clamp((scrollY - runwayGeo.top) / runwayGeo.scrollSpan, 0, 1);
    const shouldLift = p >= 0.008;
    if (p < 0.64 && editSwapAnim) {
      clearEditSwapState();
    }
    // If user scrolls back up to Hero after trying on Outfit Edit looks, re-lock model to active Hero rack garment
    if (p < 0.25 && editModelDressed) {
      const heroItem = WARDROBE_ITEMS[activeWardrobeId];
      if (heroItem && editModelDressed.dataset.asset !== heroItem.modelAsset) {
        applyWardrobeSelection(activeWardrobeId);
      }
    }

    // Capture exact live screen coordinates of the hanging garment right at scroll lift-off
    if (shouldLift && !liftOrigin) {
      liftOrigin = captureLiveLiftOrigin() || {
        cx: viewportW * 0.74,
        cy: viewportH * 0.42,
        scale: 0.48,
        rotY: 0,
      };
    } else if (!shouldLift) {
      liftOrigin = null;
    }

    setLiftedHangerState(shouldLift);

    /* ---- LAYER A: HERO STAGE (finishes exiting cleanly by p=0.25 BEFORE model enters at p=0.25) ---- */
    const heroOut = smoothstep(clamp((p - 0.13) / 0.12, 0, 1));
    const exploreOut = smoothstep(clamp(p / 0.09, 0, 1));

    if (heroStage) {
      heroStage.style.opacity = (1 - heroOut).toFixed(3);
      heroStage.classList.toggle('is-dormant', heroOut > 0.55);
    }
    if (heroBrand) {
      heroBrand.style.transform = `translate3d(${(-7 * heroOut).toFixed(2)}vw, ${(-3 * heroOut).toFixed(2)}vh, 0)`;
    }
    if (heroWardrobe) {
      const rackScale = 1 - 0.05 * heroOut;
      heroWardrobe.style.transform = `translate3d(${(9 * heroOut).toFixed(2)}vw, 0, 0) scale(${rackScale.toFixed(3)})`;
    }
    if (heroExplore) {
      heroExplore.style.opacity = (1 - exploreOut).toFixed(3);
      heroExplore.style.transform = `translate3d(0, ${(14 * exploreOut).toFixed(1)}px, 0)`;
    }

    /* ---- LAYER B: 4-STAGE SEQUENTIAL DRESSING (matches video 00:03 -> 00:05 cleanly!) ---- */
    //   p = 0.25..0.38: Model enters from right (+9vw -> 0vw) side-by-side with intact cloth on left (ZERO face collision!)
    //   p = 0.39..0.50: Arms outstretched wide (45 deg) slipping into the wide-open garment (#editModelPuton)
    //   p = 0.51..0.60: Arms half-lowered (18 deg) wrapping lapels cleanly shut (#editModelWrap)
    //   p = 0.61..1.00: Final tailored dressed look (#editModelDressed) + 4 dynamic Outfit Edit cards
    const modelIn = smoothstep(clamp((p - 0.25) / 0.12, 0, 1));
    const stageAlpha = clamp(modelIn * 1.3, 0, 1);

    const modelX = lerp(9.5, 0, modelIn);
    const modelY = lerp(3.0, 0, modelIn);
    const modelScale = lerp(0.965, 1, modelIn);
    const modelTransform =
      `translate3d(${modelX.toFixed(2)}vw, ${modelY.toFixed(2)}vh, 0) scale(${modelScale.toFixed(4)})`;

    if (editStage) {
      editStage.style.opacity = stageAlpha.toFixed(3);
      editStage.classList.toggle('is-interactive', p > 0.64);
    }

    if (editModel) {
      editModel.style.transform = modelTransform;
    }

    // Razor-crisp sequential pose handoffs (~0.025 beat each) -> smooth 45deg -> 18deg -> 0deg arm motion with ZERO 4-arms ghosting!
    const baseOut = 1 - smoothstep(clamp((p - 0.388) / 0.022, 0, 1));
    const putonIn = smoothstep(clamp((p - 0.382) / 0.026, 0, 1));
    const putonOut = 1 - smoothstep(clamp((p - 0.506) / 0.024, 0, 1));
    const wrapIn = smoothstep(clamp((p - 0.500) / 0.026, 0, 1));
    const wrapOut = 1 - smoothstep(clamp((p - 0.604) / 0.024, 0, 1));
    const dressedIn = smoothstep(clamp((p - 0.598) / 0.026, 0, 1));

    if (editModelBase) {
      editModelBase.style.opacity = baseOut.toFixed(3);
    }

    if (editModelPuton) {
      const putonAlpha = clamp(putonIn * putonOut, 0, 1);
      const putonProgress = clamp((p - 0.39) / 0.12, 0, 1);
      editModelPuton.style.opacity = putonAlpha.toFixed(3);
      editModelPuton.style.transform = `scale(${lerp(1.01, 0.995, putonProgress).toFixed(4)})`;
    }

    if (editModelWrap) {
      const wrapAlpha = clamp(wrapIn * wrapOut, 0, 1);
      const wrapProgress = clamp((p - 0.50) / 0.11, 0, 1);
      editModelWrap.style.opacity = wrapAlpha.toFixed(3);
      editModelWrap.style.transform = `scale(${lerp(1.005, 0.996, wrapProgress).toFixed(4)})`;
    }

    if (editModelDressed) {
      if (editSwapAnim && p >= 0.64) {
        applyLiveEditSwapAnimation(now);
      } else {
        editModelDressed.style.opacity = dressedIn.toFixed(3);
        editModelDressed.style.setProperty('--fit-solid', '100%');
        editModelDressed.style.setProperty('--fit-fade', '100%');
      }
    }

    if (editWearingPill) {
      editWearingPill.classList.toggle('is-shown', p > 0.70);
    }

    /* ---- LAYER C: ONE WHOLE UNBROKEN FLYING GARMENT (Lift -> Sweep Left -> Meet Torso Below Chin) ---- */
    if (flyingCloth) {
      if (!shouldLift || !liftOrigin) {
        flyingCloth.style.opacity = '0';
      } else {
        // Keep mid-flight on the LEFT (36vw) and lower torso height (57vh) so coat & model appear
        // side-by-side (matching video frame 00:24) and NEVER cross in front of her face!
        const midX = viewportW * 0.36;
        const midY = viewportH * 0.57;
        const targetX = runwayGeo.targetX || viewportW * 0.5;
        const targetY = Math.max(runwayGeo.targetY || viewportH * 0.60, viewportH * 0.58);

        let cx;
        let cy;
        let rotZ;
        let rotY = 0;
        let scale;

        if (p <= 0.26) {
          // Leg 1: Lift pixel-for-pixel off wooden hanger & sweep WHOLE garment across crisp "FASH"
          const t1 = smoothstep(clamp((p - 0.008) / 0.252, 0, 1));
          const ctrl1X = lerp(liftOrigin.cx, midX, 0.45);
          const ctrl1Y = Math.min(liftOrigin.cy, midY) - viewportH * 0.055;

          cx = quadBezier(liftOrigin.cx, ctrl1X, midX, t1);
          cy = quadBezier(liftOrigin.cy, ctrl1Y, midY, t1);
          rotY = lerp(liftOrigin.rotY, 0, clamp(t1 * 2.5, 0, 1));
          rotZ = lerp(0, -18, t1);
          scale = lerp(liftOrigin.scale, 1.04, t1);
        } else {
          // Leg 2: Glide cleanly from left (36vw) onto her dead-center shoulders (50vw) below chin height
          const t2 = smoothstep(clamp((p - 0.26) / 0.135, 0, 1));
          const ctrl2X = lerp(midX, targetX, 0.42);
          const ctrl2Y = Math.max(midY, targetY) + viewportH * 0.01;

          cx = quadBezier(midX, ctrl2X, targetX, t2);
          cy = quadBezier(midY, ctrl2Y, targetY, t2);
          rotZ = lerp(-18, 0, t2);
          scale = lerp(1.04, 0.98, t2);
        }

        // Dissolve crisply right as her wide-open arms receive the garment (p = 0.365 -> 0.398)
        const handoffAlpha = 1 - smoothstep(clamp((p - 0.365) / 0.033, 0, 1));
        const tx = cx - runwayGeo.clothW * 0.5;
        const ty = cy - runwayGeo.clothH * 0.5;

        flyingCloth.style.transform =
          `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) perspective(1200px) ` +
          `rotateY(${rotY.toFixed(2)}deg) rotate(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        flyingCloth.style.opacity = clamp(handoffAlpha, 0, 1).toFixed(3);
      }
    }

    /* ---- OUTFIT EDIT CORNER PRODUCT TAGS (staggered glide-in + height-clamped opposing parallax) ---- */
    const heightDamp = clamp((viewportH - 500) / 360, 0.34, 1);
    const maxTravel = clamp((viewportH - 540) * 0.22, 16, 72);

    for (let i = 0; i < editTags.length; i++) {
      const tag = editTags[i];
      const speed = parseFloat(tag.dataset.speed) || 0;
      const isLeft =
        tag.classList.contains('edit-tag--tl') || tag.classList.contains('edit-tag--bl');
      const staggerStart = 0.68 + i * 0.025;
      const tagIn = smoothstep(clamp((p - staggerStart) / 0.14, 0, 1));

      const enterX = (isLeft ? -34 : 34) * (1 - tagIn);
      const enterY = 24 * (1 - tagIn);

      const rawParallaxY = (p - 0.87) * speed * 520 * heightDamp;
      const parallaxY = clamp(rawParallaxY, -maxTravel, maxTravel);

      tag.style.opacity = tagIn.toFixed(3);
      tag.style.transform = `translate3d(${enterX.toFixed(1)}px, ${(enterY + parallaxY).toFixed(1)}px, 0)`;
    }
  }

  function clearDesktopRunwayStyles() {
    if (heroStage) {
      heroStage.style.opacity = '';
      heroStage.classList.remove('is-dormant');
    }
    if (heroBrand) heroBrand.style.transform = '';
    if (heroWardrobe) heroWardrobe.style.transform = '';
    if (heroExplore) {
      heroExplore.style.opacity = '';
      heroExplore.style.transform = '';
    }
    if (editStage) {
      editStage.style.opacity = '';
      editStage.classList.add('is-interactive');
    }
    if (editModel) editModel.style.transform = '';
    if (editModelPuton) {
      editModelPuton.style.opacity = '0';
      editModelPuton.style.transform = '';
    }
    if (editModelWrap) {
      editModelWrap.style.opacity = '0';
      editModelWrap.style.transform = '';
    }
    if (flyingCloth) {
      flyingCloth.style.opacity = '0';
      flyingCloth.style.transform = '';
    }
    editTags.forEach((tag) => {
      tag.style.opacity = '';
      tag.style.transform = '';
    });
  }

  function updateFlowParallax(scrollY) {
    const viewCenterY = scrollY + viewportH * 0.5;
    const widthDamp = viewportW <= 540 ? 0.28 : viewportW <= 860 ? 0.45 : 1;

    for (let i = 0; i < flowParallaxAnchors.length; i++) {
      const item = flowParallaxAnchors[i];
      const distRatio = (item.centerY - viewCenterY) / Math.max(viewportH, 1);
      const translateY = distRatio * item.speed * 600 * widthDamp;
      const translateX = item.driftX ? distRatio * item.driftX * widthDamp : 0;
      item.el.style.transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0)`;
    }
  }

  function updateElegance(scrollY) {
    if (!eleganceSection) return;
    const metric = sectionMetrics.find((m) => m.id === 'style');
    if (!metric) return;

    const scrollableDistance = Math.max(metric.height - viewportH, viewportH * 0.6);
    const entryStart = metric.top - viewportH * 0.2;
    const totalSpan = scrollableDistance + viewportH * 0.2;
    const progress = clamp((scrollY - entryStart) / Math.max(totalSpan, 1), 0, 1);

    // Managed sticky studio backdrop: sunlit halo blooms & drifts upward, diagonal light sweeps, bronze vignette deepens
    if (eleganceGlow) {
      const glowScale = lerp(0.86, 1.14, smoothstep(progress));
      const glowShiftY = lerp(5, -3.5, progress);
      const glowOpacity = lerp(0.55, 1.0, smoothstep(clamp(progress / 0.55, 0, 1))) *
        lerp(1, 0.88, clamp((progress - 0.7) / 0.3, 0, 1));
      eleganceGlow.style.transform = `translate3d(-50%, calc(-50% + ${glowShiftY.toFixed(2)}vh), 0) scale(${glowScale.toFixed(3)})`;
      eleganceGlow.style.opacity = glowOpacity.toFixed(3);
    }

    if (eleganceBeam) {
      const beamX = lerp(-6, 6, progress);
      eleganceBeam.style.transform = `translate3d(${beamX.toFixed(2)}%, 0, 0)`;
      eleganceBeam.style.opacity = lerp(0.65, 1, smoothstep(progress)).toFixed(3);
    }

    if (eleganceVignette) {
      eleganceVignette.style.opacity = lerp(0.45, 0.94, smoothstep(progress)).toFixed(3);
    }

    // Stage 1 (0.00 -> 0.34): Coat (left) & Dress (right) glide cleanly behind ELEGANCE onto her shoulders
    const flyT = smoothstep(clamp(progress / 0.34, 0, 1));
    const flyEnter = smoothstep(clamp(progress / 0.10, 0, 1));
    const flyExit = 1 - smoothstep(clamp((progress - 0.28) / 0.075, 0, 1));
    const flyOpacity = clamp(flyEnter * flyExit, 0, 1);

    const spreadFactor = viewportW < 768 ? 0.52 : 1;

    if (eleganceCoat) {
      const coatX = lerp(-30 * spreadFactor, -1.5, flyT);
      const coatY = lerp(5, 0, flyT);
      const coatRot = lerp(-14, 0, flyT);
      const coatScale = lerp(1.04, 0.94, flyT);

      eleganceCoat.style.transform =
        `translate3d(calc(-50% + ${coatX.toFixed(2)}vw), ${coatY.toFixed(2)}vh, 0) ` +
        `rotate(${coatRot.toFixed(2)}deg) scale(${coatScale.toFixed(3)})`;
      eleganceCoat.style.opacity = flyOpacity.toFixed(3);
    }

    if (eleganceDress) {
      const dressX = lerp(28 * spreadFactor, 1.5, flyT);
      const dressY = lerp(7, 0.5, flyT);
      const dressRot = lerp(12, 0, flyT);
      const dressScale = lerp(1.02, 0.92, flyT);

      eleganceDress.style.transform =
        `translate3d(calc(-50% + ${dressX.toFixed(2)}vw), ${dressY.toFixed(2)}vh, 0) ` +
        `rotate(${dressRot.toFixed(2)}deg) scale(${dressScale.toFixed(3)})`;
      eleganceDress.style.opacity = flyOpacity.toFixed(3);
    }

    // Stage 2-4: Real sequential assembly (no double coat, zero dangling ghost clothes!)
    const usePutonSeq = eleganceHasPutonSeq && viewportW > 860;

    if (usePutonSeq) {
      // Base slip (0..0.34) -> 45deg Open Arms Put-On (0.34..0.48) -> 18deg Wrap Shut (0.48..0.61) -> Tailored Final (0.61..1.00)
      // Tight handoff windows eliminate any double-arm ghosting between sequential dressing poses!
      const baseOut = 1 - smoothstep(clamp((progress - 0.332) / 0.016, 0, 1));
      const putonIn = smoothstep(clamp((progress - 0.330) / 0.016, 0, 1));
      const putonOut = 1 - smoothstep(clamp((progress - 0.476) / 0.015, 0, 1));
      const wrapIn = smoothstep(clamp((progress - 0.474) / 0.015, 0, 1));
      const wrapOut = 1 - smoothstep(clamp((progress - 0.606) / 0.016, 0, 1));
      const dressedIn = smoothstep(clamp((progress - 0.604) / 0.016, 0, 1));

      if (eleganceModelBase) eleganceModelBase.style.opacity = baseOut.toFixed(3);
      if (eleganceModelPuton) {
        const pProg = clamp((progress - 0.33) / 0.15, 0, 1);
        eleganceModelPuton.style.opacity = clamp(putonIn * putonOut, 0, 1).toFixed(3);
        eleganceModelPuton.style.transform = `scale(${lerp(1.01, 0.996, pProg).toFixed(4)})`;
      }
      if (eleganceModelWrap) {
        const wProg = clamp((progress - 0.48) / 0.13, 0, 1);
        eleganceModelWrap.style.opacity = clamp(wrapIn * wrapOut, 0, 1).toFixed(3);
        eleganceModelWrap.style.transform = `scale(${lerp(1.005, 0.996, wProg).toFixed(4)})`;
      }
      if (eleganceModelDressed) {
        eleganceModelDressed.style.opacity = dressedIn.toFixed(3);
        eleganceModelDressed.style.setProperty('--el-solid', '100%');
        eleganceModelDressed.style.setProperty('--el-fade', '100%');
      }
    } else {
      // Feathered top-down assembly for 2nd-colour/Hoodie/Denim or narrow mobile viewports (zero colour mismatch!)
      const fitT = smoothstep(clamp((progress - 0.30) / 0.24, 0, 1));
      const solidStop = clamp(fitT * 128 - 28, 0, 100);
      const fadeStop = clamp(fitT * 128 + 4, 0, 100);
      const baseOut = 1 - smoothstep(clamp((fitT - 0.28) / 0.48, 0, 1));

      if (eleganceModelBase) eleganceModelBase.style.opacity = baseOut.toFixed(3);
      if (eleganceModelPuton) eleganceModelPuton.style.opacity = '0';
      if (eleganceModelWrap) eleganceModelWrap.style.opacity = '0';
      if (eleganceModelDressed) {
        eleganceModelDressed.style.opacity = clamp(fitT * 2.4, 0, 1).toFixed(3);
        eleganceModelDressed.style.setProperty('--el-solid', `${solidStop.toFixed(1)}%`);
        eleganceModelDressed.style.setProperty('--el-fade', `${fadeStop.toFixed(1)}%`);
      }
    }

    // Scroll-driven eyebrow reveal ("A TOUCH OF TIMELESS")
    if (eleganceEyebrow) {
      const eyebrowT = easeOutCubic(clamp((progress - 0.04) / 0.15, 0, 1));
      const eyebrowY = lerp(22, 0, eyebrowT);
      eleganceEyebrow.style.transform = `translate3d(0, ${eyebrowY.toFixed(1)}px, 0)`;
      eleganceEyebrow.style.opacity = eyebrowT.toFixed(3);
    }

    // Scroll-driven letter-by-letter cascade for E - L - E - G - A - N - C - E (reversible when scrolling back up!)
    if (eleganceLetters.length) {
      const staggerStep = 0.076;
      const letterDur = 0.145;
      for (let i = 0; i < eleganceLetters.length; i++) {
        const letterEl = eleganceLetters[i];
        const start = 0.10 + i * staggerStep;
        const rawT = clamp((progress - start) / letterDur, 0, 1);
        const eased = easeOutCubic(rawT);
        const yPct = lerp(112, 0, eased);
        const letterScale = lerp(0.88, 1, eased);
        const alpha = smoothstep(clamp(rawT * 1.5, 0, 1));

        letterEl.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0) scale(${letterScale.toFixed(4)})`;
        letterEl.style.opacity = alpha.toFixed(3);
      }
    }

    if (eleganceCopy) {
      const headlineScale = lerp(0.95, 1.04, progress);
      eleganceCopy.style.transform = `scale(${headlineScale.toFixed(4)})`;
    }
  }

  function resetMotionTransforms() {
    setLiftedHangerState(false);
    cancelScrollGlide();
    clearDesktopRunwayStyles();
    if (editModelBase) editModelBase.style.opacity = '0';
    if (editModelPuton) {
      editModelPuton.style.opacity = '0';
      editModelPuton.style.transform = '';
    }
    if (editModelWrap) {
      editModelWrap.style.opacity = '0';
      editModelWrap.style.transform = '';
    }
    clearEditSwapState();
    if (editModelDressed) {
      editModelDressed.style.opacity = '1';
      editModelDressed.style.setProperty('--fit-solid', '100%');
      editModelDressed.style.setProperty('--fit-fade', '100%');
    }
    if (editWearingPill) editWearingPill.classList.add('is-shown');
    flowParallaxItems.forEach((el) => {
      el.style.transform = '';
    });
    if (eleganceCopy) eleganceCopy.style.transform = '';
    if (eleganceEyebrow) {
      eleganceEyebrow.style.transform = '';
      eleganceEyebrow.style.opacity = '1';
    }
    eleganceLetters.forEach((el) => {
      el.style.transform = '';
      el.style.opacity = '1';
    });
    if (eleganceGlow) {
      eleganceGlow.style.transform = '';
      eleganceGlow.style.opacity = '';
    }
    if (eleganceBeam) {
      eleganceBeam.style.transform = '';
      eleganceBeam.style.opacity = '';
    }
    if (eleganceVignette) eleganceVignette.style.opacity = '';
    if (eleganceModelBase) eleganceModelBase.style.opacity = '0';
    if (eleganceModelPuton) {
      eleganceModelPuton.style.opacity = '0';
      eleganceModelPuton.style.transform = '';
    }
    if (eleganceModelWrap) {
      eleganceModelWrap.style.opacity = '0';
      eleganceModelWrap.style.transform = '';
    }
    if (eleganceModelDressed) {
      eleganceModelDressed.style.opacity = '1';
      eleganceModelDressed.style.setProperty('--el-solid', '100%');
      eleganceModelDressed.style.setProperty('--el-fade', '100%');
    }
    if (eleganceCoat) {
      eleganceCoat.style.transform = '';
      eleganceCoat.style.opacity = '0';
    }
    if (eleganceDress) {
      eleganceDress.style.transform = '';
      eleganceDress.style.opacity = '0';
    }
  }

  function advanceScrollGlide(now) {
    if (!scrollGlide) return false;
    const rawT = clamp((now - scrollGlide.startTime) / scrollGlide.duration, 0, 1);
    const eased = easeInOutCubic(rawT);
    const nextY = lerp(scrollGlide.from, scrollGlide.to, eased);
    window.scrollTo({ top: nextY, behavior: 'instant' });

    if (rawT >= 1) {
      scrollGlide = null;
      return false;
    }
    return true;
  }

  function tick(now = performance.now()) {
    rafId = null;
    needsTick = false;

    const gliding = advanceScrollGlide(now);
    const scrollY = window.scrollY;
    updateActiveNav(scrollY);
    updateBackgroundTheme(scrollY);

    if (!prefersReducedMotion) {
      updateIntroRunway(scrollY, now);
      updateFlowParallax(scrollY);
      updateElegance(scrollY);
    }

    if (gliding || editSwapAnim) {
      requestTick();
    }
  }

  function requestTick() {
    if (!needsTick) {
      needsTick = true;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  /* ------------------------------------------------------------------------
     7. Initialization & Event Listeners
     ------------------------------------------------------------------------ */
  function handleResize() {
    measureLayout();
    requestTick();
  }

  function handleReducedMotionChange(event) {
    prefersReducedMotion = event.matches;
    if (prefersReducedMotion) {
      resetMotionTransforms();
      revealElements.forEach((el) => el.classList.add('is-visible'));
    } else {
      measureLayout();
      requestTick();
    }
  }

  function init() {
    initImageFallbacks();
    initScrollReveals();
    initControls();
    measureLayout();
    if (prefersReducedMotion) {
      resetMotionTransforms();
    }
    tick();

    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('load', () => {
      measureLayout();
      requestTick();
    });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
    } else if (typeof reducedMotionQuery.addListener === 'function') {
      reducedMotionQuery.addListener(handleReducedMotionChange);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
