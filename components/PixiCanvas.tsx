'use client';

import { useEffect, useRef } from 'react';
import * as PIXI from 'pixi.js';
// pixi-filters package — install via `npm i pixi-filters` or `yarn add pixi-filters`
import { BloomFilter, GlowFilter } from 'pixi-filters';
import { useUIStore } from '../store/useUIStore';

/**
 * PixiCanvas.tsx (updated)
 * - Loads /track.json (public/track.json)
 * - Loads sprite assets from /sprites/
 * - Uses BloomFilter and GlowFilter to produce cinematic glow
 * - Uses sprites instead of drawn Graphics for production visuals
 *
 * Sprites expected in public/sprites/:
 * - node.png (base node)
 * - node_heat.png (soft radial sprite for additive heat)
 * - node_cyan.png (soft radial sprite for cyan reroute)
 * - train_freight.png
 * - train_express.png
 *
 * Replace assets with higher-res sprites or atlases as needed.
 */

type NodeData = { id: string; x: number; y: number; meta?: any };
type EdgeData = { id: string; from: string; to: string; type?: string };
type TrackJSON = { nodes: NodeData[]; edges: EdgeData[]; exampleTrains?: any[] };

export default function PixiCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<PIXI.Application | null>(null);

  const fractureSignal = useUIStore((s) => s.fractureSignal);
  const signalFailure = useUIStore((s) => s.signalFailure);
  const priorityOverride = useUIStore((s) => s.priorityOverride);
  const emergency = useUIStore((s) => s.emergency);
  const mode = useUIStore((s) => s.mode);

  useEffect(() => {
    if (!containerRef.current) return;

    const app = new PIXI.Application({
      resizeTo: containerRef.current,
      backgroundAlpha: 0,
      antialias: true,
      powerPreference: 'high-performance',
      autoDensity: true,
    });
    appRef.current = app;
    containerRef.current.appendChild(app.view as HTMLCanvasElement);

    // Layers
    const gridLayer = new PIXI.Container();
    const trackLayer = new PIXI.Container();
    const nodesLayer = new PIXI.Container();
    const trainsLayer = new PIXI.Container();
    const fxLayer = new PIXI.Container();

    app.stage.addChild(gridLayer, trackLayer, nodesLayer, trainsLayer, fxLayer);

    // Bloom / Glow pipeline
    const bloom = new BloomFilter({
      blur: 6,
      quality: 8,
      threshold: 0.2,
      resolution: 1
    });
    const glow = new GlowFilter({
      distance: 18,
      outerStrength: 1.2,
      innerStrength: 0.1,
      color: 0x07f0ff,
      quality: 0.3
    });
    // apply bloom to fxLayer so heat/cyan and trains have bloom
    fxLayer.filters = [bloom, glow];

    // subtle grid background
    const grid = new PIXI.Graphics();
    const drawGrid = () => {
      grid.clear();
      const { width, height } = app.renderer;
      const gap = 64;
      grid.lineStyle(1, 0x0b0d12, 0.08);
      for (let x = 0; x < width; x += gap) {
        grid.moveTo(x, 0);
        grid.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gap) {
        grid.moveTo(0, y);
        grid.lineTo(width, y);
      }
    };
    drawGrid();
    gridLayer.addChild(grid);

    // Load track JSON and assets
    let nodesMap = new Map<string, NodeData>();
    let nodeSprites: Record<string, PIXI.Container> = {};
    let trains: PIXI.Container[] = [];

    const sprites = {
      node: '/sprites/node.png',
      nodeHeat: '/sprites/node_heat.png',
      nodeCyan: '/sprites/node_cyan.png',
      freight: '/sprites/train_freight.png',
      express: '/sprites/train_express.png'
    };

    // use PIXI.Loader
    const loader = new PIXI.Loader();
    Object.values(sprites).forEach((p) => loader.add(p));
    loader.add('/track.json');

    loader.load((_, resources) => {
      const track = (resources['/track.json']?.data || resources['track.json']?.data) as TrackJSON;
      if (!track) {
        console.warn('track.json not found or invalid');
        return;
      }

      // build nodes map and sprites
      track.nodes.forEach((n) => nodesMap.set(n.id, n));
      const w = app.renderer.width;
      const h = app.renderer.height;

      // draw edges first
      track.edges.forEach((e) => {
        const from = nodesMap.get(e.from);
        const to = nodesMap.get(e.to);
        if (!from || !to) return;
        const g = new PIXI.Graphics();
        g.lineStyle(e.type === 'loop' ? 2 : 4, 0x2b2e35, 0.9);
        g.moveTo(from.x * w, from.y * h);
        g.lineTo(to.x * w, to.y * h);
        trackLayer.addChild(g);
      });

      // create node containers with base sprite + heat + cyan
      track.nodes.forEach((n) => {
        const cont = new PIXI.Container();
        const nx = n.x * w;
        const ny = n.y * h;
        cont.x = nx;
        cont.y = ny;

        // base node sprite
        const baseTex = resources[sprites.node]?.texture;
        const base = new PIXI.Sprite(baseTex);
        base.anchor.set(0.5);
        base.scale.set(0.75);
        base.tint = 0xffffff;
        cont.addChild(base);

        // heat sprite (additive) — placed on fxLayer to enable bloom
        const heatTex = resources[sprites.nodeHeat]?.texture;
        const heat = new PIXI.Sprite(heatTex);
        heat.anchor.set(0.5);
        heat.blendMode = PIXI.BLEND_MODES.ADD;
        heat.alpha = 0;
        heat.scale.set(0.6);
        heat.tint = 0xff2b2b;
        fxLayer.addChild(heat);

        // cyan sprite for AI reroute
        const cyanTex = resources[sprites.nodeCyan]?.texture;
        const cyan = new PIXI.Sprite(cyanTex);
        cyan.anchor.set(0.5);
        cyan.blendMode = PIXI.BLEND_MODES.ADD;
        cyan.alpha = 0;
        cyan.scale.set(0.6);
        cyan.tint = 0x07f0ff;
        fxLayer.addChild(cyan);

        nodesLayer.addChild(cont);
        nodeSprites[n.id] = { container: cont, base, heat, cyan } as any;
      });

      // create train sprites from exampleTrains
      (track.exampleTrains || []).forEach((t, idx) => {
        const texPath = t.type === 'freight' ? sprites.freight : sprites.express;
        const tex = resources[texPath].texture;
        const spr = new PIXI.Sprite(tex);
        spr.anchor.set(0.5);
        spr.scale.set(t.type === 'freight' ? 0.85 : 0.55);
        spr.tint = t.type === 'freight' ? 0x9aa0a6 : 0xffffff;
        trainsLayer.addChild(spr);
        trains.push(createTrainController(spr, t, track, nodesMap));
      });
    });

    // helper to create a controller object controlling a sprite along path (returns a container-like object)
    function createTrainController(sprite: PIXI.Sprite, spec: any, track: TrackJSON, nodes: Map<string, NodeData>) {
      // map path to absolute positions
      const pathPoints = (spec.path || []).map((id: string) => {
        const n = nodes.get(id);
        const w = app.renderer.width;
        const h = app.renderer.height;
        return n ? { x: n.x * w, y: n.y * h } : null;
      }).filter(Boolean);

      return {
        sprite,
        spec,
        pathPoints,
        progress: 0
      };
    }

    // Animation loop state
    let last = performance.now();
    let pulse = 0;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const tick = (now: number) => {
      const dt = Math.min(24, now - last);
      last = now;
      pulse += dt * 0.005;

      // For each node, animate heat sprite based on a synthetic predictive score or external fracture
      Object.entries(nodeSprites).forEach(([id, obj]) => {
        const { container, heat, cyan } = obj as any;
        // compute a base predictive score — seeded by id hash for variation
        const seed = id.charCodeAt(0) % 7;
        const base = (Math.sin(pulse + seed * 0.6) + 1) / 2; // 0..1

        // intensify if fractureSignal targets a node (example: B)
        const isFractureTarget = fractureSignal && id === 'B';
        const predictive = Math.min(1, base + (isFractureTarget ? 0.9 : 0));

        heat.alpha = lerp(heat.alpha, predictive * 0.85, 0.12);
        heat.scale.set(lerp(heat.scale.x, 0.5 + predictive * 1.6, 0.08));
        // position the fx sprites to the node's container
        heat.x = container.x;
        heat.y = container.y;

        // cyan AI reroute highlight when signalFailure is true: stronger near B
        if (signalFailure) {
          const nodeB = nodeSprites['B']?.container;
          if (nodeB) {
            const dist = Math.hypot(container.x - nodeB.x, container.y - nodeB.y);
            const intensity = Math.max(0, 1 - dist / 420);
            cyan.alpha = lerp(cyan.alpha, intensity * 0.8, 0.12);
            cyan.scale.set(lerp(cyan.scale.x, 0.5 + intensity * 1.2, 0.1));
            cyan.x = container.x;
            cyan.y = container.y;
          }
        } else {
          cyan.alpha = lerp(cyan.alpha, 0, 0.08);
        }
      });

      // Move trains along their paths (simple linear interpolation between path points)
      trains.forEach((tCtrl: any) => {
        const points = tCtrl.pathPoints;
        if (!points || points.length < 2) return;
        tCtrl.progress += dt * (tCtrl.spec.speed * (priorityOverride && tCtrl.spec.type === 'express' ? 1.6 : 1));
        const p = tCtrl.progress % 1;

        // simple segment mapping
        const totalSeg = points.length - 1;
        const segF = p * totalSeg;
        const segIndex = Math.floor(segF);
        const localT = segF - segIndex;
        const a = points[segIndex];
        const b = points[Math.min(segIndex + 1, points.length - 1)];
        tCtrl.sprite.x = lerp(a.x, b.x, localT);
        tCtrl.sprite.y = lerp(a.y, b.y, localT);

        // If freight near mid node B and express approaching, move freight to side track
        if (tCtrl.spec.type === 'freight') {
          const distToB = Math.hypot(tCtrl.sprite.x - (nodesMap.get('B')!.x * app.renderer.width), tCtrl.sprite.y - (nodesMap.get('B')!.y * app.renderer.height));
          if (distToB < 120) {
            // push to a side offset
            tCtrl.sprite.x = lerp(tCtrl.sprite.x, nodesMap.get('B')!.x * app.renderer.width + 90, 0.08);
            tCtrl.sprite.y = lerp(tCtrl.sprite.y, nodesMap.get('B')!.y * app.renderer.height + 70, 0.06);
            tCtrl.sprite.rotation = lerp((tCtrl.sprite.rotation || 0), 0.06, 0.06);
          } else {
            // natural alignment
          }
        }

        // add small trailing glow for express
        if (tCtrl.spec.type === 'express') {
          tCtrl.sprite.alpha = lerp(tCtrl.sprite.alpha ?? 1, emergency ? 0.6 : 1, 0.06);
        }
      });

      // emergency dimming
      fxLayer.alpha = emergency ? 0.45 : 1.0;

      app.renderer.render(app.stage);
      // keep ticker in sync (avoid double-calling)
    };

    app.ticker.add(tick);

    // resize handling
    const onResize = () => {
      drawGrid();
      // re-position nodes & trains to new w/h (simple recalculation)
      if (nodesMap.size && Object.keys(nodeSprites).length) {
        const { width, height } = app.renderer;
        Object.entries(nodeSprites).forEach(([id, obj]) => {
          const n = nodesMap.get(id);
          if (!n) return;
          const container = obj.container as PIXI.Container;
          container.x = n.x * width;
          container.y = n.y * height;
        });
      }
    };
    window.addEventListener('resize', onResize);

    // cleanup
    return () => {
      window.removeEventListener('resize', onResize);
      app.ticker.remove(tick);
      app.destroy(true, { children: true, texture: true, baseTexture: true });
      appRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, [fractureSignal, signalFailure, priorityOverride, emergency, mode]);

  return <div ref={containerRef} className="w-full h-full absolute inset-0 z-0" />;
}
