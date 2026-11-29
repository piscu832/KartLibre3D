// Generador 3D de Circuitos (Kartódromo V1 y Kartódromo V2 con llantas blancas)
// Soporta V1 (Buenos Aires con Boxes y Torre) y V2 (Internacional rodeado de llantas blancas de 3 de alto)

(function () {
  const DEFAULT_PIXEL_SCALE = 0.34;
  const TRACK_HALF_WIDTH = 6.8; // 13.6m de ancho total para permitir sobrepasos entre los 8 karts

  // Textura HD de asfalto de competición con áridos, huellas de goma engomada y líneas de borde
  function createAsphaltTexture(isRain) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");

    // Asfalto betún oscuro de competición (evita el aspecto lavado y grisáceo)
    const baseAsphalt = isRain ? "#16191F" : "#242831";
    ctx.fillStyle = baseAsphalt;
    ctx.fillRect(0, 0, 1024, 1024);

    // 1. Áridos y gravilla mineral en múltiples frecuencias
    for (let i = 0; i < 45000; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      const size = Math.random() < 0.85 ? 1 : 2;
      const shade = Math.random();
      if (shade > 0.6) {
        ctx.fillStyle = `rgba(220, 230, 242, ${isRain ? 0.045 : 0.055})`;
      } else if (shade > 0.25) {
        ctx.fillStyle = `rgba(10, 12, 16, ${isRain ? 0.09 : 0.08})`;
      } else {
        ctx.fillStyle = `rgba(160, 175, 190, ${isRain ? 0.035 : 0.04})`;
      }
      ctx.fillRect(x, y, size, size);
    }

    // 2. Trazada de goma engomada (Racing Line): los karts depositan caucho caliente en el carril de carrera
    const rubberGrad = ctx.createLinearGradient(0, 0, 1024, 0);
    rubberGrad.addColorStop(0.00, "rgba(0, 0, 0, 0.22)");
    rubberGrad.addColorStop(0.18, "rgba(255, 255, 255, 0.02)");
    rubberGrad.addColorStop(0.32, "rgba(12, 14, 18, 0.40)"); // Huella izquierda engomada
    rubberGrad.addColorStop(0.50, "rgba(10, 12, 16, 0.28)"); // Centro
    rubberGrad.addColorStop(0.68, "rgba(12, 14, 18, 0.40)"); // Huella derecha engomada
    rubberGrad.addColorStop(0.82, "rgba(255, 255, 255, 0.02)");
    rubberGrad.addColorStop(1.00, "rgba(0, 0, 0, 0.22)");
    ctx.fillStyle = rubberGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    // 3. Líneas blancas continuas de delimitación de pista (pintura de pista FIA)
    ctx.fillStyle = "#F2F5F8";
    ctx.fillRect(36, 0, 24, 1024);
    ctx.fillRect(1024 - 60, 0, 24, 1024);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 95);
    tex.anisotropy = 16;
    return tex;
  }

  // Textura de pasto / césped húmedo (para Kartódromo V1)
  function createGrassTexture(isRain) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = isRain ? "#324424" : "#44622B";
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 9000; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(85,115,45,0.28)" : "rgba(25,38,15,0.28)";
      ctx.fillRect(x, y, 2, 3);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(90, 90);
    return tex;
  }

  // Textura realista de tierra removida / arada (exclusiva para Kartódromo V2)
  function createDirtTexture(isRain) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    // Color base terroso: marrón arcilla cálido en seco / chocolate oscuro húmedo en lluvia
    const baseColor = isRain ? "#3E2616" : "#6E4527";
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 512, 512);

    // 1. Manchas orgánicas de humedad y gradiente de suelo desparejo
    for (let i = 0; i < 40; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 512;
      const rad = 45 + Math.random() * 100;
      const grad = ctx.createRadialGradient(rx, ry, 5, rx, ry, rad);
      if (isRain) {
        grad.addColorStop(0, Math.random() > 0.5 ? "rgba(25, 14, 8, 0.55)" : "rgba(75, 46, 27, 0.4)");
      } else {
        grad.addColorStop(0, Math.random() > 0.5 ? "rgba(70, 40, 20, 0.52)" : "rgba(135, 88, 52, 0.45)");
      }
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Surcos ondulados de tierra arada / removida (rastras y huellas de máquina o arado)
    const furrowCount = 52;
    for (let f = 0; f < furrowCount; f++) {
      const yBase = (f / furrowCount) * 512;
      ctx.beginPath();
      let x = 0;
      let y = yBase + (Math.random() - 0.5) * 8;
      ctx.moveTo(x, y);
      while (x < 512) {
        x += 20 + Math.random() * 25;
        y = yBase + Math.sin(x * 0.035 + f * 0.4) * 5 + (Math.random() - 0.5) * 4;
        ctx.lineTo(x, y);
      }
      // Sombra del surco (hendidura en la tierra)
      ctx.lineWidth = 4 + Math.random() * 5;
      ctx.strokeStyle = isRain ? "rgba(15, 8, 4, 0.5)" : "rgba(38, 20, 9, 0.46)";
      ctx.stroke();

      // Cresta iluminada del surco (tierra volcada hacia arriba)
      ctx.beginPath();
      x = 0;
      ctx.moveTo(x, yBase - 2.5);
      while (x < 512) {
        x += 20 + Math.random() * 25;
        y = yBase - 2.5 + Math.sin(x * 0.035 + f * 0.4) * 5 + (Math.random() - 0.5) * 3;
        ctx.lineTo(x, y);
      }
      ctx.lineWidth = 2.5 + Math.random() * 3;
      ctx.strokeStyle = isRain ? "rgba(95, 58, 34, 0.35)" : "rgba(165, 112, 70, 0.42)";
      ctx.stroke();
    }

    // 3. Terrones y grumos de tierra suelta levantada
    const clodCount = 750;
    for (let c = 0; c < clodCount; c++) {
      const cx = Math.random() * 512;
      const cy = Math.random() * 512;
      const rw = 2.5 + Math.random() * 6;
      const rh = 2 + Math.random() * 4.5;

      // Sombra del terrón
      ctx.fillStyle = isRain ? "rgba(10, 5, 2, 0.6)" : "rgba(25, 12, 5, 0.55)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1.4, rw, rh * 0.9, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();

      // Cuerpo del terrón
      ctx.fillStyle = isRain
        ? (Math.random() > 0.5 ? "#26150B" : "#422816")
        : (Math.random() > 0.5 ? "#56341B" : "#8A5832");
      ctx.beginPath();
      ctx.ellipse(cx, cy, rw * 0.9, rh * 0.8, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();

      // Brillo tenue en el borde superior del terrón
      if (Math.random() > 0.35) {
        ctx.fillStyle = isRain ? "rgba(105, 68, 40, 0.45)" : "rgba(182, 128, 82, 0.45)";
        ctx.beginPath();
        ctx.ellipse(cx - 0.5, cy - 0.8, rw * 0.55, rh * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Granulado fino, arenilla y micropartículas de tierra suelta
    const particleCount = 15000;
    for (let p = 0; p < particleCount; p++) {
      const px = Math.random() * 512;
      const py = Math.random() * 512;
      const rand = Math.random();
      if (rand < 0.35) {
        ctx.fillStyle = isRain ? "rgba(12, 6, 2, 0.55)" : "rgba(30, 16, 7, 0.5)";
      } else if (rand < 0.7) {
        ctx.fillStyle = isRain ? "rgba(80, 48, 28, 0.42)" : "rgba(128, 86, 52, 0.42)";
      } else {
        ctx.fillStyle = isRain ? "rgba(110, 72, 44, 0.35)" : "rgba(188, 138, 92, 0.45)";
      }
      ctx.fillRect(px, py, Math.random() > 0.7 ? 2 : 1, Math.random() > 0.7 ? 2 : 1);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(75, 75);
    tex.anisotropy = 8;
    return tex;
  }

  // Cartel numerado de curva (1 al 10 como en Kartódromo-V1.jpeg)
  function createCornerSign(num) {
    const group = new THREE.Group();
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8),
      new THREE.MeshStandardMaterial({ color: "#CFD8DC", roughness: 0.4, metalness: 0.6 })
    );
    post.position.y = 1.3;
    group.add(post);

    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#16191F";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 118, 118);
    ctx.fillStyle = "#16191F";
    ctx.font = "900 72px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(num), 64, 66);

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.7, 0.12),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) })
    );
    board.position.y = 2.8;
    group.add(board);
    return group;
  }

  // Geometría 3D de una pila de 3 llantas de contención blancas
  function createTripleTireStackGeometry() {
    const pts = [];
    const innerR = 0.20;
    const tireR = 0.44;
    const grooveR = 0.38;
    const tireH = 0.25;

    // Base inferior
    pts.push(new THREE.Vector2(innerR, 0.01));
    pts.push(new THREE.Vector2(tireR * 0.90, 0.02));

    for (let t = 0; t < 3; t++) {
      const baseY = t * tireH + 0.02;
      pts.push(new THREE.Vector2(tireR * 0.98, baseY + tireH * 0.20));
      pts.push(new THREE.Vector2(tireR * 1.04, baseY + tireH * 0.50)); // perfil redondeado de la llanta
      pts.push(new THREE.Vector2(tireR * 0.98, baseY + tireH * 0.80));
      if (t < 2) {
        pts.push(new THREE.Vector2(grooveR, baseY + tireH)); // separación visible entre llantas
      }
    }
    // Tapa y hueco central
    pts.push(new THREE.Vector2(tireR * 0.90, 3 * tireH + 0.02));
    pts.push(new THREE.Vector2(innerR, 3 * tireH + 0.02));
    pts.push(new THREE.Vector2(innerR, 0.01));

    const geo = new THREE.LatheGeometry(pts, 12);
    geo.computeVertexNormals();
    return geo;
  }

  // Textura procedural de alambrado olímpico / romboidal (Foto 1 y Foto 2)
  let cachedChainLinkTex = null;
  function getChainLinkTexture() {
    if (cachedChainLinkTex) return cachedChainLinkTex;
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = "rgba(165, 178, 192, 0.95)";
    ctx.lineWidth = 3.2;
    for (let i = -128; i <= 256; i += 16) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 128); ctx.lineTo(i + 128, 0); ctx.stroke();
    }
    cachedChainLinkTex = new THREE.CanvasTexture(canvas);
    cachedChainLinkTex.wrapS = THREE.RepeatWrapping;
    cachedChainLinkTex.wrapT = THREE.RepeatWrapping;
    return cachedChainLinkTex;
  }

  // Banners oficiales de sponsors de Buenos Aires (LÜSQTOFF, Waterplast, ROTAX, RUS - Foto 1)
  let cachedSponsorTextures = null;
  function getSponsorBannerTextures() {
    if (cachedSponsorTextures) return cachedSponsorTextures;

    // 1. LÜSQTOFF
    const c1 = document.createElement("canvas");
    c1.width = 512; c1.height = 128;
    const ctx1 = c1.getContext("2d");
    ctx1.fillStyle = "#FF5800";
    ctx1.fillRect(0, 0, 512, 128);
    ctx1.fillStyle = "#14171C";
    ctx1.fillRect(0, 0, 16, 128); ctx1.fillRect(512 - 16, 0, 16, 128);
    ctx1.fillStyle = "#FFFFFF";
    ctx1.font = "italic 900 68px 'Segoe UI', Impact, Arial, sans-serif";
    ctx1.textAlign = "center"; ctx1.textBaseline = "middle";
    ctx1.fillText("LÜSQTOFF", 256, 54);
    ctx1.fillStyle = "#14171C";
    ctx1.font = "bold 20px 'Segoe UI', Arial, sans-serif";
    ctx1.fillText("HERRAMIENTAS • POWER TOOLS", 256, 104);

    // 2. Waterplast
    const c2 = document.createElement("canvas");
    c2.width = 512; c2.height = 128;
    const ctx2 = c2.getContext("2d");
    ctx2.fillStyle = "#005BA6";
    ctx2.fillRect(0, 0, 512, 128);
    ctx2.fillStyle = "#38BDF8";
    ctx2.beginPath(); ctx2.arc(70, 64, 38, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillStyle = "#005BA6";
    ctx2.beginPath(); ctx2.arc(84, 58, 32, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillStyle = "#FFFFFF";
    ctx2.font = "italic 900 64px 'Segoe UI', Arial, sans-serif";
    ctx2.textAlign = "left"; ctx2.textBaseline = "middle";
    ctx2.fillText("Waterplast", 125, 54);
    ctx2.fillStyle = "#BAE6FD";
    ctx2.font = "900 22px 'Segoe UI', Arial, sans-serif";
    ctx2.fillText("A TU AGUA", 130, 98);

    // 3. ROTAX
    const c3 = document.createElement("canvas");
    c3.width = 512; c3.height = 128;
    const ctx3 = c3.getContext("2d");
    ctx3.fillStyle = "#F8FAFC";
    ctx3.fillRect(0, 0, 512, 128);
    ctx3.fillStyle = "#D51C24";
    ctx3.fillRect(0, 0, 512, 14); ctx3.fillRect(0, 114, 512, 14);
    ctx3.fillStyle = "#D51C24";
    ctx3.font = "italic 900 78px 'Segoe UI', Impact, Arial, sans-serif";
    ctx3.textAlign = "center"; ctx3.textBaseline = "middle";
    ctx3.fillText("ROTAX", 256, 56);
    ctx3.fillStyle = "#1E293B";
    ctx3.font = "bold 18px 'Segoe UI', Arial, sans-serif";
    ctx3.fillText("MAX CHALLENGE ARGENTINA", 256, 98);

    // 4. RUS (Río Uruguay Seguros)
    const c4 = document.createElement("canvas");
    c4.width = 512; c4.height = 128;
    const ctx4 = c4.getContext("2d");
    ctx4.fillStyle = "#0288D1";
    ctx4.fillRect(0, 0, 512, 128);
    ctx4.fillStyle = "#D51C24";
    ctx4.beginPath(); ctx4.moveTo(35, 20); ctx4.lineTo(75, 64); ctx4.lineTo(35, 108); ctx4.lineTo(15, 108); ctx4.lineTo(55, 64); ctx4.lineTo(15, 20); ctx4.closePath(); ctx4.fill();
    ctx4.fillStyle = "#FFFFFF";
    ctx4.font = "italic 900 66px 'Segoe UI', Impact, Arial, sans-serif";
    ctx4.textAlign = "left"; ctx4.textBaseline = "middle";
    ctx4.fillText("RUS", 95, 52);
    ctx4.font = "900 20px 'Segoe UI', Arial, sans-serif";
    ctx4.fillText("RÍO URUGUAY SEGUROS", 95, 96);

    cachedSponsorTextures = [
      new THREE.CanvasTexture(c1),
      new THREE.CanvasTexture(c2),
      new THREE.CanvasTexture(c3),
      new THREE.CanvasTexture(c4)
    ];
    cachedSponsorTextures.forEach((t) => { t.anisotropy = 4; });
    return cachedSponsorTextures;
  }

  // La icónica Tribuna Monumental de hormigón brutalista del Autódromo de Buenos Aires (Foto 1)
  function createGalvezMonumentalGrandstand() {
    const group = new THREE.Group();
    const concreteMat = new THREE.MeshStandardMaterial({ color: "#828994", roughness: 0.82, metalness: 0.08 });
    const darkConcreteMat = new THREE.MeshStandardMaterial({ color: "#505662", roughness: 0.88, metalness: 0.05 });

    const GS_WIDTH = 96;
    const GS_DEPTH = 36;
    const CANOPY_ANGLE = 0.70; // ~40 grados de inclinación

    // 10 Columnas / pilares masivos de hormigón armado
    const pillarGeomFront = new THREE.BoxGeometry(1.8, 22, 2.2);
    const pillarGeomBack = new THREE.BoxGeometry(2.0, 32, 2.6);
    for (let i = 0; i < 10; i++) {
      const z = -GS_WIDTH * 0.45 + (i / 9) * GS_WIDTH * 0.9;
      const pf = new THREE.Mesh(pillarGeomFront, concreteMat);
      pf.position.set(-9, 11, z);
      pf.castShadow = true;
      group.add(pf);

      const pb = new THREE.Mesh(pillarGeomBack, concreteMat);
      pb.position.set(9, 16, z);
      pb.castShadow = true;
      group.add(pb);
    }

    // Techo voladizo masivo inclinado (Canopy de hormigón característico)
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(GS_DEPTH + 6, 1.4, GS_WIDTH + 4), concreteMat);
    roofSlab.position.set(0, 27, 0);
    roofSlab.rotation.z = -CANOPY_ANGLE;
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    group.add(roofSlab);

    // Costillas / vigas maestras bajo el techo
    for (let i = 0; i < 10; i++) {
      const z = -GS_WIDTH * 0.45 + (i / 9) * GS_WIDTH * 0.9;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(GS_DEPTH + 4, 2.0, 1.1), darkConcreteMat);
      rib.position.set(0, 25.8, z);
      rib.rotation.z = -CANOPY_ANGLE;
      group.add(rib);
    }

    // Gradas escalonadas de hormigón (18 niveles)
    const stepDepth = 1.35;
    const stepHeight = 0.85;
    for (let s = 0; s < 18; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(stepDepth, stepHeight, GS_WIDTH - 2),
        s % 2 === 0 ? concreteMat : darkConcreteMat
      );
      step.position.set(-11 + s * stepDepth * 0.85, 4.2 + s * stepHeight, 0);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    // Paredes laterales triangulares de hormigón
    [-1, 1].forEach((side) => {
      const z = side * (GS_WIDTH * 0.5 + 0.2);
      const wallGeom = new THREE.BufferGeometry();
      const vertices = new Float32Array([
        -18, 0, z,   14, 0, z,   14, 38, z,
        -18, 0, z,   14, 38, z,  -18, 14, z
      ]);
      wallGeom.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
      wallGeom.computeVertexNormals();
      const wall = new THREE.Mesh(wallGeom, concreteMat);
      wall.castShadow = true;
      group.add(wall);
    });

    // Reflectores de iluminación en el borde superior del techo
    for (let i = 0; i < 8; i++) {
      const z = -GS_WIDTH * 0.4 + (i / 7) * GS_WIDTH * 0.8;
      const flood = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 2.4), darkConcreteMat);
      flood.position.set(13.8, 38.5, z);
      group.add(flood);
    }

    return group;
  }

  window.buildKartodromoTrack = function (scene, isRain, trackId) {
    trackId = (trackId === "V2") ? "V2" : "V1";
    const trackDef = (window.TRACKS_CATALOG && window.TRACKS_CATALOG[trackId]) || (window.TRACKS_CATALOG && window.TRACKS_CATALOG.V1) || {
      id: "V1",
      scale: 0.34,
      centerX: 800,
      centerY: 520,
      pixelPoints: window.TRACK_PIXEL_POINTS,
      cornerLabels: window.TRACK_CORNER_LABELS,
      hasWhiteTireWalls: false,
      startSampleIndex: 16
    };

    const PIXEL_SCALE = trackDef.scale || DEFAULT_PIXEL_SCALE;
    const CENTER_PX = trackDef.centerX || 800;
    const CENTER_PY = trackDef.centerY || (trackId === "V2" ? 450 : 520);
    const pixelPoints = trackDef.pixelPoints || window.TRACK_PIXEL_POINTS;
    const isV2 = (trackId === "V2");

    function pixelToWorld(px, py) {
      return new THREE.Vector3(
        (px - CENTER_PX) * PIXEL_SCALE,
        0,
        (py - CENTER_PY) * PIXEL_SCALE
      );
    }

    function worldToPixel(x, z) {
      return {
        px: x / PIXEL_SCALE + CENTER_PX,
        py: z / PIXEL_SCALE + CENTER_PY
      };
    }

    const trackGroup = new THREE.Group();
    scene.add(trackGroup);

    // 1. Construir curva cerrada CatmullRomCurve3 a partir de los puntos del trazado seleccionado
    const rawPts = pixelPoints.map((p) => pixelToWorld(p.px, p.py));
    const spline = new THREE.CatmullRomCurve3(rawPts, true, "centripetal", 0.5);

    const SEGMENTS = 720;
    const samples = [];
    let totalLength = 0;

    for (let i = 0; i < SEGMENTS; i++) {
      const t = i / SEGMENTS;
      const pt = spline.getPointAt(t);
      const tan = spline.getTangentAt(t).normalize();
      // Normal hacia la derecha en el plano XZ
      const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();

      // Interpolación de speedHint desde los puntos originales del circuito activo
      const rawIdx = Math.floor(t * pixelPoints.length) % pixelPoints.length;
      const nextRawIdx = (rawIdx + 1) % pixelPoints.length;
      const localFrac = (t * pixelPoints.length) - Math.floor(t * pixelPoints.length);
      const sh = THREE.MathUtils.lerp(
        pixelPoints[rawIdx].speedHint || 1.0,
        pixelPoints[nextRawIdx].speedHint || 1.0,
        localFrac
      );

      if (i > 0) {
        totalLength += pt.distanceTo(samples[i - 1].pt);
      }
      samples.push({
        t,
        pt,
        tan,
        right,
        dist: totalLength,
        speedHint: sh,
        optimalOffset: 0,
        curvature: 0
      });
    }
    totalLength += samples[0].pt.distanceTo(samples[SEGMENTS - 1].pt);

    // Precalcular la Trazada Ideal (Optimal Racing Line: Exterior -> Ápice -> Exterior)
    // manteniéndose siempre dentro del asfalto (máximo ±3.8m respecto al centro de 6.8m de semiancho)
    const rawApex = new Float32Array(SEGMENTS);
    for (let i = 0; i < SEGMENTS; i++) {
      const sPrev = samples[(i - 6 + SEGMENTS) % SEGMENTS];
      const sNext = samples[(i + 6) % SEGMENTS];
      const turnDir = sNext.tan.dot(samples[i].right) - sPrev.tan.dot(samples[i].right);
      samples[i].curvature = Math.abs(turnDir);
      // Hacia el ápice interno de la curva
      rawApex[i] = THREE.MathUtils.clamp(turnDir * 14.5, -3.8, 3.8);
    }

    const lineBufA = new Float32Array(SEGMENTS);
    const lineBufB = new Float32Array(SEGMENTS);
    for (let i = 0; i < SEGMENTS; i++) {
      const aheadApex = rawApex[(i + 16) % SEGMENTS];
      const curApex = rawApex[i];
      const behindApex = rawApex[(i - 14 + SEGMENTS) % SEGMENTS];
      // Abrirse ligeramente antes de la curva (-0.30), tocar el ápice (+1.05) y abrirse a la salida (-0.20)
      lineBufA[i] = THREE.MathUtils.clamp(curApex * 1.05 - aheadApex * 0.30 - behindApex * 0.20, -3.8, 3.8);
    }

    // Suavizado Gaussiano circular para que la trazada sea una curva continua y fluida
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 0; i < SEGMENTS; i++) {
        let sum = 0;
        let wSum = 0;
        for (let k = -6; k <= 6; k++) {
          const w = 7 - Math.abs(k);
          sum += lineBufA[(i + k + SEGMENTS) % SEGMENTS] * w;
          wSum += w;
        }
        lineBufB[i] = sum / wSum;
      }
      lineBufA.set(lineBufB);
    }

    for (let i = 0; i < SEGMENTS; i++) {
      samples[i].optimalOffset = THREE.MathUtils.clamp(lineBufA[i], -3.8, 3.8);
      // Ajustar speedHint según la curvatura geométrica real para que los bots frenen antes de curvas cerradas
      const aheadCurv = Math.max(
        samples[i].curvature,
        samples[(i + 10) % SEGMENTS].curvature,
        samples[(i + 20) % SEGMENTS].curvature
      );
      const geomHint = THREE.MathUtils.clamp(1.0 - aheadCurv * 1.65, 0.44, 1.0);
      samples[i].speedHint = Math.min(samples[i].speedHint, geomHint);
    }

    // 2. Terreno exterior e interior: Tierra removida en Pista V2 / Césped en Pista V1
    const groundTex = isV2 ? createDirtTexture(isRain) : createGrassTexture(isRain);
    const groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1400, 1400, 16, 16),
      new THREE.MeshStandardMaterial({
        map: groundTex,
        roughness: isRain ? (isV2 ? 0.72 : 0.65) : (isV2 ? 0.94 : 0.88),
        metalness: isV2 ? 0.02 : 0.04,
        polygonOffset: true,
        polygonOffsetFactor: 4.0,
        polygonOffsetUnits: 4.0
      })
    );
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = -0.15;
    groundMesh.receiveShadow = true;
    groundMesh.renderOrder = 0;
    trackGroup.add(groundMesh);

    // 3. Malla continua de Asfalto + Pianitos (Kerbs) Rojos y Blancos
    const roadPositions = [];
    const roadNormals = [];
    const roadUvs = [];
    const roadIndices = [];

    const kerbPositions = [];
    const kerbColors = [];
    const kerbIndices = [];
    let kerbVertCount = 0;

    for (let i = 0; i <= SEGMENTS; i++) {
      const s = samples[i % SEGMENTS];
      const leftEdge = s.pt.clone().addScaledVector(s.right, -TRACK_HALF_WIDTH);
      const rightEdge = s.pt.clone().addScaledVector(s.right, TRACK_HALF_WIDTH);

      roadPositions.push(leftEdge.x, 0.04, leftEdge.z);
      roadPositions.push(rightEdge.x, 0.04, rightEdge.z);
      roadNormals.push(0, 1, 0, 0, 1, 0);

      const vCoord = (i / SEGMENTS) * 95;
      roadUvs.push(0, vCoord, 1, vCoord);

      if (i < SEGMENTS) {
        const base = i * 2;
        roadIndices.push(base, base + 1, base + 2);
        roadIndices.push(base + 1, base + 3, base + 2);
      }

      // Pianitos (Kerbs) en zonas de curva (donde speedHint < 0.86)
      if (i < SEGMENTS && s.speedHint < 0.86) {
        const sNext = samples[(i + 1) % SEGMENTS];
        const isRed = (i % 2 === 0);
        const cr = isRed ? 0.86 : 0.95;
        const cg = isRed ? 0.14 : 0.96;
        const cb = isRed ? 0.16 : 0.98;
        const kerbW = 1.05;

        [-1, 1].forEach((side) => {
          const offsetInner = side * (TRACK_HALF_WIDTH - 0.15);
          const offsetOuter = side * (TRACK_HALF_WIDTH + kerbW);

          const p1 = s.pt.clone().addScaledVector(s.right, offsetInner);
          const p2 = s.pt.clone().addScaledVector(s.right, offsetOuter);
          const p3 = sNext.pt.clone().addScaledVector(sNext.right, offsetInner);
          const p4 = sNext.pt.clone().addScaledVector(sNext.right, offsetOuter);

          kerbPositions.push(
            p1.x, 0.055, p1.z,
            p2.x, 0.085, p2.z,
            p3.x, 0.055, p3.z,
            p4.x, 0.085, p4.z
          );
          for (let k = 0; k < 4; k++) kerbColors.push(cr, cg, cb);

          if (side === 1) {
            kerbIndices.push(kerbVertCount, kerbVertCount + 2, kerbVertCount + 1);
            kerbIndices.push(kerbVertCount + 1, kerbVertCount + 2, kerbVertCount + 3);
          } else {
            kerbIndices.push(kerbVertCount, kerbVertCount + 1, kerbVertCount + 2);
            kerbIndices.push(kerbVertCount + 1, kerbVertCount + 3, kerbVertCount + 2);
          }
          kerbVertCount += 4;
        });
      }
    }

    const roadGeom = new THREE.BufferGeometry();
    roadGeom.setAttribute("position", new THREE.Float32BufferAttribute(roadPositions, 3));
    roadGeom.setAttribute("normal", new THREE.Float32BufferAttribute(roadNormals, 3));
    roadGeom.setAttribute("uv", new THREE.Float32BufferAttribute(roadUvs, 2));
    roadGeom.setIndex(roadIndices);

    const asphaltTex = createAsphaltTexture(isRain);
    const roadMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: isRain ? 0.16 : 0.62,
      metalness: isRain ? 0.38 : 0.08,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1.5,
      polygonOffsetUnits: -1.5
    });
    const roadMesh = new THREE.Mesh(roadGeom, roadMat);
    roadMesh.receiveShadow = true;
    roadMesh.renderOrder = 1;
    trackGroup.add(roadMesh);

    const kerbGeom = new THREE.BufferGeometry();
    kerbGeom.setAttribute("position", new THREE.Float32BufferAttribute(kerbPositions, 3));
    kerbGeom.setAttribute("color", new THREE.Float32BufferAttribute(kerbColors, 3));
    kerbGeom.setIndex(kerbIndices);
    kerbGeom.computeVertexNormals();
    const kerbMesh = new THREE.Mesh(
      kerbGeom,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.45,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2.5,
        polygonOffsetUnits: -2.5
      })
    );
    kerbMesh.receiveShadow = true;
    kerbMesh.renderOrder = 2;
    trackGroup.add(kerbMesh);

    // 4. Línea de Largada/Llegada a cuadros y Cajones blancos de Grilla
    const startSampleIndex = typeof trackDef.startSampleIndex === "number" ? trackDef.startSampleIndex : (isV2 ? 0 : 16);
    const startSample = samples[startSampleIndex];
    const startAngleY = Math.atan2(startSample.tan.x, startSample.tan.z);

    // Pórtico de largada con semáforos y cartel del circuito
    const gantryGroup = new THREE.Group();
    gantryGroup.position.copy(startSample.pt);
    gantryGroup.rotation.y = startAngleY;
    trackGroup.add(gantryGroup);

    // Línea a cuadros en el asfalto
    const checkCanvas = document.createElement("canvas");
    checkCanvas.width = 256;
    checkCanvas.height = 64;
    const cctx = checkCanvas.getContext("2d");
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 16; c++) {
        cctx.fillStyle = (r + c) % 2 === 0 ? "#FFFFFF" : "#14171C";
        cctx.fillRect(c * 16, r * 16, 16, 16);
      }
    }
    const startLineMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(TRACK_HALF_WIDTH * 1.92, 1.8),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(checkCanvas),
        polygonOffset: true,
        polygonOffsetFactor: -3.5,
        polygonOffsetUnits: -3.5
      })
    );
    startLineMesh.rotation.x = -Math.PI / 2;
    startLineMesh.position.y = 0.052;
    startLineMesh.renderOrder = 3;
    gantryGroup.add(startLineMesh);

    // Columnas y puente del pórtico
    const metalPillarMat = new THREE.MeshStandardMaterial({ color: "#CFD8DC", roughness: 0.35, metalness: 0.7 });
    [-TRACK_HALF_WIDTH - 1.2, TRACK_HALF_WIDTH + 1.2].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.8, 10), metalPillarMat);
      pillar.position.set(px, 3.4, 0);
      gantryGroup.add(pillar);
    });
    const crossbar = new THREE.Mesh(
      new THREE.BoxGeometry((TRACK_HALF_WIDTH + 1.4) * 2, 1.15, 0.55),
      new THREE.MeshStandardMaterial({ color: "#D51C24", roughness: 0.35 })
    );
    crossbar.position.set(0, 6.4, 0);
    gantryGroup.add(crossbar);

    // Cartel en el pórtico
    const bannerCanvas = document.createElement("canvas");
    bannerCanvas.width = 1024;
    bannerCanvas.height = 128;
    const bctx = bannerCanvas.getContext("2d");
    bctx.fillStyle = "#C61820";
    bctx.fillRect(0, 0, 1024, 128);
    bctx.fillStyle = "#FFFFFF";
    bctx.font = "900 54px 'Segoe UI', Arial, sans-serif";
    bctx.textAlign = "center";
    bctx.textBaseline = "middle";
    bctx.fillText(isV2 ? "KARTÓDROMO INTERNACIONAL • V2" : "KARTÓDROMO CIUDAD DE BUENOS AIRES", 512, 66);
    const bannerPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(TRACK_HALF_WIDTH * 1.85, 1.05),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bannerCanvas) })
    );
    bannerPlane.position.set(0, 6.4, -0.29);
    bannerPlane.rotation.y = Math.PI;
    gantryGroup.add(bannerPlane);

    // Cajones blancos de largada pintados en el asfalto para los 8 corredores (como en la Imagen 1)
    const gridSlots = [];
    const whiteLineMat = new THREE.MeshBasicMaterial({
      color: 0xE6ECF2,
      polygonOffset: true,
      polygonOffsetFactor: -3.5,
      polygonOffsetUnits: -3.5
    });
    for (let rank = 0; rank < 8; rank++) {
      const row = Math.floor(rank / 2);
      const col = rank % 2; // 0 = izquierda, 1 = derecha
      const sampleIdx = (startSampleIndex - 5 - row * 4 + SEGMENTS) % SEGMENTS;
      const gs = samples[sampleIdx];
      const lateralOffset = (col === 0 ? -1 : 1) * 2.35 + (col === 1 ? -0.2 : 0.2);

      const pos = gs.pt.clone().addScaledVector(gs.right, lateralOffset);
      pos.y = 0.038;
      const heading = Math.atan2(gs.tan.x, gs.tan.z);

      // Pintar el cajón blanco en U sobre el asfalto (exacto a Imagen 1)
      const boxGroup = new THREE.Group();
      boxGroup.position.set(pos.x, 0.052, pos.z);
      boxGroup.rotation.y = heading;

      const frontBar = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.14), whiteLineMat);
      frontBar.rotation.x = -Math.PI / 2;
      frontBar.position.set(0, 0, 1.35);
      frontBar.renderOrder = 3;
      boxGroup.add(frontBar);

      [-0.98, 0.98].forEach((lx) => {
        const sideBar = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.6), whiteLineMat);
        sideBar.rotation.x = -Math.PI / 2;
        sideBar.position.set(lx, 0, 0.6);
        sideBar.renderOrder = 3;
        boxGroup.add(sideBar);
      });
      trackGroup.add(boxGroup);

      gridSlots.push({
        position: pos,
        heading,
        t: sampleIdx / SEGMENTS,
        lateralOffset
      });
    }

    // 5. Edificio de Boxes de 2 Plantas + Torre de Control Gris con Ventanas Rojas (Idéntico a Imagen 1)
    const pitAnchor = samples[(startSampleIndex - 8 + SEGMENTS) % SEGMENTS];
    const pitGroup = new THREE.Group();
    pitGroup.position.copy(pitAnchor.pt);
    pitGroup.rotation.y = Math.atan2(pitAnchor.tan.x, pitAnchor.tan.z);
    trackGroup.add(pitGroup);

    // Edificio de Boxes a la izquierda de la recta
    const pitBuilding = new THREE.Group();
    pitBuilding.position.set(-TRACK_HALF_WIDTH - 10.5, 0, 14);
    pitGroup.add(pitBuilding);

    const darkGlassMat = new THREE.MeshStandardMaterial({ color: "#1B222C", roughness: 0.15, metalness: 0.7 });
    const roofMat = new THREE.MeshStandardMaterial({ color: "#323842", roughness: 0.5 });

    if (!isV2) {
      // Edificio Oficial Waterplast de los boxes del Kartódromo de Buenos Aires (Foto 2)
      const waterplastBlueMat = new THREE.MeshStandardMaterial({
        color: "#005BA6",
        roughness: 0.52,
        metalness: 0.15
      });
      const darkMetalMat = new THREE.MeshStandardMaterial({
        color: "#181B22",
        roughness: 0.55,
        metalness: 0.82
      });

      // Fachada con logotipo Waterplast de alta resolución
      const wpCanvas = document.createElement("canvas");
      wpCanvas.width = 1024;
      wpCanvas.height = 256;
      const wpCtx = wpCanvas.getContext("2d");
      wpCtx.fillStyle = "#005BA6";
      wpCtx.fillRect(0, 0, 1024, 256);
      // Paneles metálicos acanalados
      wpCtx.strokeStyle = "#004780";
      wpCtx.lineWidth = 3;
      for (let x = 0; x < 1024; x += 32) {
        wpCtx.beginPath(); wpCtx.moveTo(x, 0); wpCtx.lineTo(x, 256); wpCtx.stroke();
      }
      // Logo Waterplast grande en blanco y celeste
      wpCtx.fillStyle = "#38BDF8";
      wpCtx.beginPath(); wpCtx.arc(160, 115, 65, 0, Math.PI * 2); wpCtx.fill();
      wpCtx.fillStyle = "#005BA6";
      wpCtx.beginPath(); wpCtx.arc(180, 105, 56, 0, Math.PI * 2); wpCtx.fill();
      wpCtx.fillStyle = "#FFFFFF";
      wpCtx.font = "italic 900 96px 'Segoe UI', Arial, sans-serif";
      wpCtx.textAlign = "left"; wpCtx.textBaseline = "middle";
      wpCtx.fillText("Waterplast", 245, 105);
      wpCtx.fillStyle = "#E0F2FE";
      wpCtx.font = "900 34px 'Segoe UI', Arial, sans-serif";
      wpCtx.fillText("A TU AGUA", 255, 175);
      const wpTex = new THREE.CanvasTexture(wpCanvas);

      // Galpón principal azul Waterplast
      const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(11, 6.2, 72), waterplastBlueMat);
      baseBlock.position.set(0, 3.1, 0);
      baseBlock.castShadow = true;
      baseBlock.receiveShadow = true;
      pitBuilding.add(baseBlock);

      // Cartel frontal grande Waterplast
      const wpSignPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(38, 9.5),
        new THREE.MeshBasicMaterial({ map: wpTex, side: THREE.DoubleSide })
      );
      wpSignPlane.rotation.y = Math.PI / 2;
      wpSignPlane.position.set(5.55, 6.2, 0);
      pitBuilding.add(wpSignPlane);

      // Techo voladizo de boxes (toldo negro extendido sobre los karts - Foto 2)
      const awning = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.35, 74), darkMetalMat);
      awning.position.set(6.2, 5.2, 0);
      awning.castShadow = true;
      pitBuilding.add(awning);

      // Columnas metálicas que sostienen el alero
      for (let z = -32; z <= 32; z += 8) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.2, 8), darkMetalMat);
        post.position.set(9.8, 2.6, z);
        post.castShadow = true;
        pitBuilding.add(post);
      }

      // Suelo de la calle de boxes con cajones de estacionamiento blancos (Foto 2)
      const pitFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(8.2, 74),
        new THREE.MeshStandardMaterial({ color: "#2B2F38", roughness: 0.85 })
      );
      pitFloor.rotation.x = -Math.PI / 2;
      pitFloor.position.set(6.0, 0.045, 0);
      pitBuilding.add(pitFloor);

      const lineMat = new THREE.MeshBasicMaterial({ color: "#F8FAFC" });
      for (let b = -28; b <= 28; b += 7) {
        const boxLine = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 0.18), lineMat);
        boxLine.rotation.x = -Math.PI / 2;
        boxLine.position.set(6.0, 0.052, b);
        pitBuilding.add(boxLine);
      }
    } else {
      const wallMat = new THREE.MeshStandardMaterial({ color: "#D8DDE3", roughness: 0.65 });

      const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 68), wallMat);
      baseBlock.position.set(0, 2.1, 0);
      pitBuilding.add(baseBlock);

      const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.8, 68), wallMat);
      upperBlock.position.set(-0.2, 6.1, 0);
      pitBuilding.add(upperBlock);

      const windowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, 65), darkGlassMat);
      windowStrip.position.set(4.6, 6.0, 0);
      pitBuilding.add(windowStrip);

      for (let z = -30; z <= 30; z += 5) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.8, 0.55), wallMat);
        col.position.set(4.65, 6.1, z);
        pitBuilding.add(col);
      }

      const roof = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.6, 70), roofMat);
      roof.position.set(0, 8.2, 0);
      pitBuilding.add(roof);

      // ==================== PUBLICIDAD GRANDE "CARAJO" EN EL EDIFICIO DE PISTA V2 ====================
      const carajoTex = new THREE.TextureLoader().load("assets/ad-carajo.jpg");
      if (THREE.SRGBColorSpace) {
        carajoTex.colorSpace = THREE.SRGBColorSpace;
      } else if (THREE.sRGBEncoding) {
        carajoTex.encoding = THREE.sRGBEncoding;
      }
      carajoTex.anisotropy = 4;

      const carajoMat = new THREE.MeshBasicMaterial({
        map: carajoTex,
        side: THREE.DoubleSide
      });

      const frameMat = new THREE.MeshStandardMaterial({
        color: "#1E293B",
        roughness: 0.35,
        metalness: 0.8
      });
      const steelTrussMat = new THREE.MeshStandardMaterial({
        color: "#94A3B8",
        roughness: 0.4,
        metalness: 0.7
      });

      // 1. Gran Cartel Publicitario en la Fachada Lateral del Edificio (frente a la pista y grilla de largada)
      // Proporción 16:9 (14.4m de ancho x 8.1m de alto)
      const facadeBillboardGroup = new THREE.Group();
      facadeBillboardGroup.position.set(5.12, 4.25, 4.0);
      facadeBillboardGroup.lookAt(15.0, 4.25, 4.0);

      const facadeBacking = new THREE.Mesh(new THREE.BoxGeometry(14.65, 8.35, 0.18), frameMat);
      facadeBillboardGroup.add(facadeBacking);

      const facadeSign = new THREE.Mesh(new THREE.PlaneGeometry(14.4, 8.1), carajoMat);
      facadeSign.position.set(0, 0, 0.11);
      facadeBillboardGroup.add(facadeSign);

      pitBuilding.add(facadeBillboardGroup);

      // 2. Cartel Monumental en el Techo del Edificio (Rooftop Billboard sobre pilotes de acero)
      // Proporción 16:9 (16.0m de ancho x 9.0m de alto) visible desde toda la recta principal
      const roofBillboardGroup = new THREE.Group();
      roofBillboardGroup.position.set(2.4, 13.8, 6.0);
      roofBillboardGroup.lookAt(15.0, 13.8, 6.0);

      // Columnas de soporte de acero ancladas al techo del edificio
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 5.8, 8), steelTrussMat);
      p1.position.set(-6.5, -3.2, 0);
      roofBillboardGroup.add(p1);

      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 5.8, 8), steelTrussMat);
      p2.position.set(6.5, -3.2, 0);
      roofBillboardGroup.add(p2);

      // Bastidor trasero del cartel de techo
      const roofBacking = new THREE.Mesh(new THREE.BoxGeometry(16.25, 9.25, 0.24), frameMat);
      roofBillboardGroup.add(roofBacking);

      // Panel publicitario principal de CARAJO
      const roofSign = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 9.0), carajoMat);
      roofSign.position.set(0, 0, 0.14);
      roofBillboardGroup.add(roofSign);

      // Focos de iluminación superior del cartel monumental (spots LED de publicidad)
      for (let s = -6.5; s <= 6.5; s += 4.33) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.2), steelTrussMat);
        arm.position.set(s, 4.65, 0.65);
        roofBillboardGroup.add(arm);

        const spot = new THREE.Mesh(
          new THREE.BoxGeometry(0.5, 0.18, 0.35),
          new THREE.MeshBasicMaterial({ color: "#FFFFFF" })
        );
        spot.position.set(s, 4.58, 1.25);
        spot.rotation.x = 0.35;
        roofBillboardGroup.add(spot);
      }

      pitBuilding.add(roofBillboardGroup);

      // 3. Cartel frontal en el testero del edificio (visible de frente al encarar la recta hacia la largada)
      const frontEndBillboard = new THREE.Group();
      frontEndBillboard.position.set(0, 4.25, -34.12);
      frontEndBillboard.lookAt(0, 4.25, -50.0);

      const frontBacking = new THREE.Mesh(new THREE.BoxGeometry(8.25, 4.75, 0.16), frameMat);
      frontEndBillboard.add(frontBacking);

      const frontSign = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.5), carajoMat);
      frontSign.position.set(0, 0, 0.10);
      frontEndBillboard.add(frontSign);

      pitBuilding.add(frontEndBillboard);
    }

    // Torre de Control elevada gris con marcos de ventana rojos a la derecha de la recta (Imagen 1)
    const towerGroup = new THREE.Group();
    towerGroup.position.set(TRACK_HALF_WIDTH + 11.5, 0, 24);
    pitGroup.add(towerGroup);

    const towerMat = new THREE.MeshStandardMaterial({ color: "#6E7682", roughness: 0.5, metalness: 0.2 });
    const redFrameMat = new THREE.MeshStandardMaterial({ color: "#B71C1C", roughness: 0.4 });

    const towerBase = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.2, 3.8), towerMat);
    towerBase.position.set(0, 2.6, 0);
    towerGroup.add(towerBase);

    const towerCabin = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 6.4), towerMat);
    towerCabin.position.set(-0.6, 6.4, 0);
    towerGroup.add(towerCabin);

    const towerRoof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 7.2), roofMat);
    towerRoof.position.set(-0.6, 8.2, 0);
    towerGroup.add(towerRoof);

    // Ventanales con marco rojo de la Torre de Control
    const towerWin = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.5, 6.6), darkGlassMat);
    towerWin.position.set(-0.6, 6.5, 0);
    towerGroup.add(towerWin);

    const redBandTop = new THREE.Mesh(new THREE.BoxGeometry(7.05, 0.18, 6.65), redFrameMat);
    redBandTop.position.set(-0.6, 7.25, 0);
    towerGroup.add(redBandTop);
    const redBandBot = new THREE.Mesh(new THREE.BoxGeometry(7.05, 0.18, 6.65), redFrameMat);
    redBandBot.position.set(-0.6, 5.75, 0);
    towerGroup.add(redBandBot);

    // 6. Barreras de Contención (Llantas Blancas de 3 de alto para V2, o Barreras clásicas para V1)
    if (trackDef.hasWhiteTireWalls) {
      // TRACK V2: RODEADA POR LLANTAS BLANCAS DE CONTENCIÓN (3 LLANTAS DE ALTO CADA PILA)
      const tireGeo = createTripleTireStackGeometry();
      const whiteTireMat = new THREE.MeshStandardMaterial({
        color: "#F4F7FB",
        roughness: 0.82,
        metalness: 0.05
      });

      const stepDist = 0.94; // separación continua entre centros de pilas (~94cm)
      const stackCountPerSide = Math.ceil(totalLength / stepDist);
      const totalStacks = stackCountPerSide * 2;
      const instancedTires = new THREE.InstancedMesh(tireGeo, whiteTireMat, totalStacks);
      instancedTires.castShadow = true;
      instancedTires.receiveShadow = true;

      const dummy = new THREE.Object3D();
      let idx = 0;
      const barrierOffset = TRACK_HALF_WIDTH + 1.15; // 7.95m del centro (justo al borde del asfalto/pianitos)

      for (let j = 0; j < stackCountPerSide; j++) {
        const t = j / stackCountPerSide;
        const pt = spline.getPointAt(t);
        const tan = spline.getTangentAt(t).normalize();
        const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
        const angleY = Math.atan2(tan.x, tan.z);

        // Lado Izquierdo (-barrierOffset)
        const leftPos = pt.clone().addScaledVector(right, -barrierOffset);
        dummy.position.set(leftPos.x, 0.02, leftPos.z);
        dummy.rotation.set(0, angleY + (Math.sin(j * 3.7) * 0.22), 0);
        dummy.scale.set(1.0, 0.98 + (j % 3) * 0.02, 1.0);
        dummy.updateMatrix();
        instancedTires.setMatrixAt(idx++, dummy.matrix);

        // Lado Derecho (+barrierOffset)
        const rightPos = pt.clone().addScaledVector(right, barrierOffset);
        dummy.position.set(rightPos.x, 0.02, rightPos.z);
        dummy.rotation.set(0, angleY + (Math.cos(j * 4.1) * 0.22), 0);
        dummy.scale.set(1.0, 0.98 + ((j + 1) % 3) * 0.02, 1.0);
        dummy.updateMatrix();
        instancedTires.setMatrixAt(idx++, dummy.matrix);
      }
      instancedTires.instanceMatrix.needsUpdate = true;
      instancedTires.renderOrder = 4;
      trackGroup.add(instancedTires);
    } else {
      // Circuito clásico V1 (Buenos Aires - Foto 1 y 2):
      // Alambrado olímpico romboidal + Banners sponsors oficiales + Pilas de neumáticos reales (negros y azul marino) + Bloques azul/blanco
      const chainLinkTex = getChainLinkTexture();
      const sponsorTexs = getSponsorBannerTextures();

      // 1. Alambrado perimetral olímpico con postes galvanizados (Foto 1 y 2)
      const fenceMat = new THREE.MeshStandardMaterial({
        map: chainLinkTex,
        transparent: true,
        alphaTest: 0.35,
        roughness: 0.45,
        metalness: 0.65,
        side: THREE.DoubleSide
      });
      const fencePostMat = new THREE.MeshStandardMaterial({ color: "#788494", roughness: 0.4, metalness: 0.7 });
      const fencePostGeom = new THREE.CylinderGeometry(0.06, 0.06, 2.7, 8);

      for (let i = 0; i < SEGMENTS; i += 8) {
        const s = samples[i];
        const sNext = samples[(i + 8) % SEGMENTS];
        const fPos1 = s.pt.clone().addScaledVector(s.right, TRACK_HALF_WIDTH + 3.8);
        const fPos2 = sNext.pt.clone().addScaledVector(sNext.right, TRACK_HALF_WIDTH + 3.8);

        const post = new THREE.Mesh(fencePostGeom, fencePostMat);
        post.position.set(fPos1.x, 1.35, fPos1.z);
        trackGroup.add(post);

        const fDist = fPos1.distanceTo(fPos2);
        const fenceMesh = new THREE.Mesh(new THREE.PlaneGeometry(fDist, 2.6), fenceMat);
        const midPos = fPos1.clone().add(fPos2).multiplyScalar(0.5);
        fenceMesh.position.set(midPos.x, 1.35, midPos.z);
        // Orientar paralelo a la pista (alineado exactamente del poste 1 al poste 2)
        fenceMesh.rotation.y = Math.atan2(fPos1.z - fPos2.z, fPos2.x - fPos1.x);

        // Ajustar repetición de textura UV para que los rombos de la reja no queden estirados
        const uv = fenceMesh.geometry.attributes.uv;
        for (let u = 0; u < uv.count; u++) {
          uv.setX(u, uv.getX(u) * (fDist * 1.5));
          uv.setY(u, uv.getY(u) * 3.5);
        }
        uv.needsUpdate = true;
        trackGroup.add(fenceMesh);

        // Barra superior tubular de la reja (rail galvanizado que une los postes)
        const rail = new THREE.Mesh(new THREE.BoxGeometry(fDist, 0.06, 0.06), fencePostMat);
        rail.position.set(midPos.x, 2.65, midPos.z);
        rail.rotation.y = Math.atan2(fPos1.z - fPos2.z, fPos2.x - fPos1.x);
        trackGroup.add(rail);
      }

      // 2. Pilas de neumáticos reales (negros y azul marino) y Bloques de contención azul y blanco
      const tireGeoReal = new THREE.CylinderGeometry(0.40, 0.40, 0.28, 12);
      const matTireBlack = new THREE.MeshStandardMaterial({ color: "#16181C", roughness: 0.75 });
      const matTireBlueDark = new THREE.MeshStandardMaterial({ color: "#1B365D", roughness: 0.70 });
      const matBarrierBlue = new THREE.MeshStandardMaterial({ color: "#005BA6", roughness: 0.5 });
      const matBarrierWhite = new THREE.MeshStandardMaterial({ color: "#F8FAFC", roughness: 0.5 });

      for (let i = 0; i < SEGMENTS; i += 6) {
        const s = samples[i];
        if (s.speedHint < 0.82) {
          // Zonas de curvas y frenada: filas de neumáticos apilados negros y azul marino (Foto 1)
          const bPos = s.pt.clone().addScaledVector(s.right, TRACK_HALF_WIDTH + 1.4);
          for (let row = 0; row < 2; row++) {
            for (let stack = 0; stack < 3; stack++) {
              const isDarkBlue = (i + row + stack) % 3 === 0;
              const tire = new THREE.Mesh(tireGeoReal, isDarkBlue ? matTireBlueDark : matTireBlack);
              tire.position.set(
                bPos.x + (s.right.x * row * 0.75),
                0.14 + stack * 0.28,
                bPos.z + (s.right.z * row * 0.75)
              );
              tire.castShadow = true;
              trackGroup.add(tire);
            }
          }
        } else if (i < 80 || i > SEGMENTS - 80) {
          // Recta principal / boxes: Bloques de contención azul y blanco alternados (Foto 2)
          const isBlue = (Math.floor(i / 6) % 2 === 0);
          const block = new THREE.Mesh(
            new THREE.BoxGeometry(1.4, 0.75, 0.55),
            isBlue ? matBarrierBlue : matBarrierWhite
          );
          const bPos = s.pt.clone().addScaledVector(s.right, -TRACK_HALF_WIDTH - 0.95);
          block.position.set(bPos.x, 0.38, bPos.z);
          block.rotation.y = Math.atan2(-s.tan.z, s.tan.x);
          block.castShadow = true;
          trackGroup.add(block);
        }

        // Banners de sponsors oficiales (LÜSQTOFF, Waterplast, ROTAX, RUS) en las curvas y rectas (Foto 1)
        if (i % 24 === 0) {
          const bannerIdx = (i / 24) % sponsorTexs.length;
          const bannerTex = sponsorTexs[bannerIdx];
          const bannerPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(5.4, 1.15),
            new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide })
          );
          const bPos = s.pt.clone().addScaledVector(s.right, TRACK_HALF_WIDTH + 2.45);
          bannerPlane.position.set(bPos.x, 0.85, bPos.z);
          bannerPlane.rotation.y = Math.atan2(-s.tan.z, s.tan.x);
          trackGroup.add(bannerPlane);
        }
      }
    }

    // 7. Carteles numerados de las curvas
    const activeCornerLabels = trackDef.cornerLabels || window.TRACK_CORNER_LABELS;
    activeCornerLabels.forEach((cl) => {
      const wPos = pixelToWorld(cl.px, cl.py);
      const sign = createCornerSign(cl.num);
      sign.position.copy(wPos);
      // Orientar cartel mirando hacia la pista
      sign.lookAt(0, 2.2, 0);
      trackGroup.add(sign);
    });

    // 8. Dirigible "GO KART" en el cielo (como en la Imagen 2 de referencia) + Tribunas y Torres de Cámara
    const blimpGroup = new THREE.Group();
    blimpGroup.position.set(-45, 58, -65);
    const blimpBody = new THREE.Mesh(
      new THREE.SphereGeometry(9, 24, 18),
      new THREE.MeshStandardMaterial({ color: "#1E3A8A", roughness: 0.35 })
    );
    blimpBody.scale.set(2.6, 0.85, 0.85);
    blimpGroup.add(blimpBody);

    const blimpStripe = new THREE.Mesh(
      new THREE.SphereGeometry(9.08, 24, 12),
      new THREE.MeshStandardMaterial({ color: "#FFD600", roughness: 0.3 })
    );
    blimpStripe.scale.set(2.61, 0.18, 0.87);
    blimpGroup.add(blimpStripe);
    trackGroup.add(blimpGroup);

    // Tribunas con público colorido y techo (Estilo Imagen 2) en sectores clave del circuito
    function createGrandstand(lengthZ) {
      const gsGroup = new THREE.Group();
      const structMat = new THREE.MeshStandardMaterial({ color: "#90A4AE", roughness: 0.5, metalness: 0.4 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.2, lengthZ), structMat);
      base.position.set(0, 2.1, 0);
      gsGroup.add(base);

      // Textura de público colorido en las gradas
      const crowdCanvas = document.createElement("canvas");
      crowdCanvas.width = 256;
      crowdCanvas.height = 64;
      const crCtx = crowdCanvas.getContext("2d");
      crCtx.fillStyle = "#263238";
      crCtx.fillRect(0, 0, 256, 64);
      const palette = ["#EF4444", "#3B82F6", "#FACC15", "#22C55E", "#F97316", "#EC4899", "#FFFFFF"];
      for (let i = 0; i < 450; i++) {
        crCtx.fillStyle = palette[i % palette.length];
        crCtx.fillRect((Math.random() * 256) | 0, (Math.random() * 58) | 0, 4, 5);
      }
      const crowdSlope = new THREE.Mesh(
        new THREE.PlaneGeometry(lengthZ - 1, 7.2),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(crowdCanvas), side: THREE.DoubleSide })
      );
      crowdSlope.rotation.y = Math.PI / 2;
      crowdSlope.rotation.x = -0.52;
      crowdSlope.position.set(2.2, 4.4, 0);
      gsGroup.add(crowdSlope);

      // Techo de la tribuna
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.35, lengthZ + 1), structMat);
      canopy.position.set(0.5, 8.2, 0);
      canopy.rotation.z = -0.08;
      gsGroup.add(canopy);

      return gsGroup;
    }

    [110, 270, 460, 610].forEach((idx) => {
      const s = samples[idx % SEGMENTS];
      const gs = createGrandstand(38);
      const pos = s.pt.clone().addScaledVector(s.right, TRACK_HALF_WIDTH + 13.5);
      gs.position.copy(pos);
      gs.rotation.y = Math.atan2(s.tan.x, s.tan.z) + Math.PI;
      trackGroup.add(gs);
    });

    if (!isV2) {
      // 1. La icónica Tribuna Monumental del Autódromo de Buenos Aires en el horizonte (Foto 1)
      const galvezGrandstand = createGalvezMonumentalGrandstand();
      // Ubicada en el fondo exterior visible al transitar las curvas y rectas de Track V1 (Foto 1)
      galvezGrandstand.position.set(-85, 0, -145);
      galvezGrandstand.rotation.y = 0.52;
      trackGroup.add(galvezGrandstand);

      // 2. Línea de arboleda espesa en el horizonte detrás de la tribuna (Foto 1)
      const treeTrunkMat = new THREE.MeshStandardMaterial({ color: "#3E2723", roughness: 0.9 });
      const treeLeafMat = new THREE.MeshStandardMaterial({ color: "#1B4D20", roughness: 0.8 });
      for (let t = 0; t < 22; t++) {
        const treeGroup = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.55, 9, 8), treeTrunkMat);
        trunk.position.y = 4.5;
        treeGroup.add(trunk);

        const crown = new THREE.Mesh(new THREE.SphereGeometry(5.2 + (t % 3) * 0.7, 8, 8), treeLeafMat);
        crown.scale.set(1.15, 1.35, 1.05);
        crown.position.y = 11.2;
        treeGroup.add(crown);

        const tx = -185 + t * 18;
        const tz = -195 + Math.sin(t * 1.7) * 16;
        treeGroup.position.set(tx, 0, tz);
        trackGroup.add(treeGroup);
      }
    }

    // Postes de iluminación del circuito (Imagen 1)
    for (let i = 0; i < SEGMENTS; i += 60) {
      const s = samples[i];
      const polePos = s.pt.clone().addScaledVector(s.right, -TRACK_HALF_WIDTH - 5.5);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 12, 8), metalPillarMat);
      pole.position.set(polePos.x, 6, polePos.z);
      trackGroup.add(pole);

      const lampHead = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.25, 0.6),
        new THREE.MeshBasicMaterial({ color: 0xFFF9C4 })
      );
      lampHead.position.set(polePos.x, 12, polePos.z);
      trackGroup.add(lampHead);
    }

    // Funciones utilitarias de consulta sobre la pista para Física e IA
    function getSampleAtT(t) {
      const normT = ((t % 1) + 1) % 1;
      const fIdx = normT * SEGMENTS;
      const i0 = Math.floor(fIdx) % SEGMENTS;
      const i1 = (i0 + 1) % SEGMENTS;
      const frac = fIdx - Math.floor(fIdx);

      const s0 = samples[i0];
      const s1 = samples[i1];
      const pt = s0.pt.clone().lerp(s1.pt, frac);
      const tan = s0.tan.clone().lerp(s1.tan, frac).normalize();
      const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      const speedHint = THREE.MathUtils.lerp(s0.speedHint, s1.speedHint, frac);
      const optimalOffset = THREE.MathUtils.lerp(s0.optimalOffset, s1.optimalOffset, frac);
      const curvature = THREE.MathUtils.lerp(s0.curvature, s1.curvature, frac);

      return { t: normT, pt, tan, right, speedHint, optimalOffset, curvature };
    }

    function findClosestTrackPoint(worldPos, hintT) {
      let bestIdx = 0;
      let bestDistSq = Infinity;

      if (typeof hintT === "number" && !isNaN(hintT)) {
        const centerIdx = Math.floor((((hintT % 1) + 1) % 1) * SEGMENTS);
        const windowSize = 45;
        for (let d = -windowSize; d <= windowSize; d++) {
          const idx = (centerIdx + d + SEGMENTS) % SEGMENTS;
          const dx = worldPos.x - samples[idx].pt.x;
          const dz = worldPos.z - samples[idx].pt.z;
          const dSq = dx * dx + dz * dz;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestIdx = idx;
          }
        }
      } else {
        for (let i = 0; i < SEGMENTS; i++) {
          const dx = worldPos.x - samples[i].pt.x;
          const dz = worldPos.z - samples[i].pt.z;
          const dSq = dx * dx + dz * dz;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestIdx = i;
          }
        }
      }

      const s = samples[bestIdx];
      const rel = new THREE.Vector3(worldPos.x - s.pt.x, 0, worldPos.z - s.pt.z);
      const lateralOffset = rel.dot(s.right);
      const t = bestIdx / SEGMENTS;

      return {
        index: bestIdx,
        t,
        sample: s,
        lateralOffset,
        distFromTrackCenter: Math.abs(lateralOffset)
      };
    }

    function setWeatherMode(rainEnabled) {
      roadMat.map = createAsphaltTexture(rainEnabled);
      roadMat.roughness = rainEnabled ? 0.15 : 0.62;
      roadMat.metalness = rainEnabled ? 0.38 : 0.08;
      roadMat.needsUpdate = true;

      groundMesh.material.map = isV2 ? createDirtTexture(rainEnabled) : createGrassTexture(rainEnabled);
      groundMesh.material.roughness = rainEnabled ? (isV2 ? 0.72 : 0.65) : (isV2 ? 0.94 : 0.88);
      groundMesh.material.needsUpdate = true;
    }

    return {
      trackId,
      trackDef,
      hasWhiteTireWalls: Boolean(trackDef.hasWhiteTireWalls),
      trackGroup,
      spline,
      samples,
      SEGMENTS,
      totalLength,
      trackHalfWidth: TRACK_HALF_WIDTH,
      startSampleIndex,
      startT: startSampleIndex / SEGMENTS,
      gridSlots,
      blimpGroup,
      getSampleAtT,
      findClosestTrackPoint,
      worldToPixel,
      pixelToWorld,
      setWeatherMode
    };
  };
})();
