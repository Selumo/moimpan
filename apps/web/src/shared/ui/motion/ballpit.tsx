"use client";

import React from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface BallpitProps {
  className?: string;
  count?: number;
  colors?: number[];
  gravity?: number;
  friction?: number;
  wallBounce?: number;
  followCursor?: boolean;
}

const DEFAULT_COLORS = [0xff5e2b, 0xff8a5b, 0xfaf7f2, 0x443e3a, 0x262321];

interface PhysicsBody {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  radius: number;
  mass: number;
  phase: number;
}

/**
 * React Bits 스타일의 Three.js 3D 물리 공(Ballpit) 인터랙티브 배경.
 * 탄성 충돌 물리 + 커서 반발력장(force-field)으로 자연스럽게 튕기고 흩어집니다.
 */
export function Ballpit({
  className = "",
  count,
  colors = DEFAULT_COLORS,
  gravity = 0.0045,
  friction = 0.994,
  wallBounce = 0.82,
  followCursor = true,
}: BallpitProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 19);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const ambient = new THREE.AmbientLight(0xfff8f2, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4eb, 2.0);
    keyLight.position.set(8, 12, 16);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xff5e2b, 3.2, 38);
    rimLight.position.set(6, -1, 11);
    scene.add(rimLight);

    const ballCount = count ?? (width < 640 ? 30 : 58);
    const geometry = new THREE.SphereGeometry(1, 32, 32);
    const material = new THREE.MeshPhysicalMaterial({
      roughness: 0.25,
      metalness: 0.06,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
    });

    const mesh = new THREE.InstancedMesh(geometry, material, ballCount);
    scene.add(mesh);

    const computeBounds = (w: number, h: number) => {
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const halfH = Math.tan(vFov / 2) * camera.position.z;
      const halfW = halfH * (w / h);
      return { maxX: halfW, maxY: halfH, maxZ: 3.6 };
    };

    let bounds = computeBounds(width, height);

    const bodies: PhysicsBody[] = [];
    const colorObj = new THREE.Color();
    for (let i = 0; i < ballCount; i += 1) {
      const radius = 0.52 + Math.random() * 0.58;
      const pos = new THREE.Vector3(
        (Math.random() - 0.5) * bounds.maxX * 1.65,
        (Math.random() - 0.5) * bounds.maxY * 1.5,
        (Math.random() - 0.5) * 3.2
      );
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.02
      );
      bodies.push({
        pos,
        vel,
        radius,
        mass: radius * radius * radius,
        phase: Math.random() * Math.PI * 2,
      });
      colorObj.setHex(colors[i % colors.length] ?? 0xff5e2b);
      mesh.setColorAt(i, colorObj);
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    const pointerTarget = new THREE.Vector3(999, 999, 0);
    const prevPointer = new THREE.Vector3(999, 999, 0);
    const pointerVel = new THREE.Vector3();
    let pointerActive = false;

    const dummy = new THREE.Object3D();
    const diff = new THREE.Vector3();
    const relVel = new THREE.Vector3();

    const handlePointerMove = (e: PointerEvent) => {
      if (!followCursor) return;
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        pointerActive = false;
        return;
      }
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      const nextX = nx * bounds.maxX;
      const nextY = ny * bounds.maxY;
      if (!pointerActive) {
        prevPointer.set(nextX, nextY, 0);
        pointerActive = true;
      } else {
        prevPointer.copy(pointerTarget);
      }
      pointerTarget.set(nextX, nextY, 0);
      pointerVel.subVectors(pointerTarget, prevPointer).clampLength(0, 0.9);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const ro = new ResizeObserver(() => {
      if (!renderer) return;
      const nextW = Math.max(container.clientWidth, 320);
      const nextH = Math.max(container.clientHeight, 320);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      bounds = computeBounds(nextW, nextH);
    });
    ro.observe(container);

    let tick = 0;
    const restitution = 0.78;
    const maxSpeed = 0.32;
    const repelRadius = 2.8;

    const stepPhysics = () => {
      tick += 0.016;

      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        if (!b) continue;

        // 부드러운 중력 + 미세 부유감으로 공들이 바닥에 뭉쳐 멈추지 않음
        b.vel.y -= gravity;
        b.vel.x += Math.sin(tick * 0.9 + b.phase) * 0.00035;
        b.vel.y += Math.cos(tick * 0.7 + b.phase) * 0.00025;

        // 커서 보이지 않는 반발력장 + 스와이프 모멘텀 전달
        if (followCursor && pointerActive) {
          const dx = b.pos.x - pointerTarget.x;
          const dy = b.pos.y - pointerTarget.y;
          const dist2d = Math.hypot(dx, dy);
          if (dist2d > 0.001 && dist2d < repelRadius + b.radius) {
            const strength = 1 - dist2d / (repelRadius + b.radius);
            b.vel.x += (dx / dist2d) * strength * 0.036 + pointerVel.x * strength * 0.09;
            b.vel.y += (dy / dist2d) * strength * 0.036 + pointerVel.y * strength * 0.09;
          }
        }

        b.vel.multiplyScalar(friction);
        b.vel.clampLength(0, maxSpeed);
        b.pos.add(b.vel);

        if (b.pos.x - b.radius < -bounds.maxX) {
          b.pos.x = -bounds.maxX + b.radius;
          b.vel.x = Math.abs(b.vel.x) * wallBounce;
        } else if (b.pos.x + b.radius > bounds.maxX) {
          b.pos.x = bounds.maxX - b.radius;
          b.vel.x = -Math.abs(b.vel.x) * wallBounce;
        }

        if (b.pos.y - b.radius < -bounds.maxY) {
          b.pos.y = -bounds.maxY + b.radius;
          b.vel.y = Math.abs(b.vel.y) * wallBounce;
          if (Math.abs(b.vel.y) < 0.015) {
            b.vel.y += 0.012;
          }
        } else if (b.pos.y + b.radius > bounds.maxY) {
          b.pos.y = bounds.maxY - b.radius;
          b.vel.y = -Math.abs(b.vel.y) * wallBounce;
        }

        if (b.pos.z - b.radius < -bounds.maxZ) {
          b.pos.z = -bounds.maxZ + b.radius;
          b.vel.z = Math.abs(b.vel.z) * wallBounce;
        } else if (b.pos.z + b.radius > bounds.maxZ) {
          b.pos.z = bounds.maxZ - b.radius;
          b.vel.z = -Math.abs(b.vel.z) * wallBounce;
        }
      }

      pointerVel.multiplyScalar(0.8);

      // 탄성 구체 충돌 해결 (질량 비례 + 슬롭으로 떨림 제거)
      for (let i = 0; i < bodies.length; i += 1) {
        const a = bodies[i];
        if (!a) continue;
        for (let j = i + 1; j < bodies.length; j += 1) {
          const b = bodies[j];
          if (!b) continue;
          diff.subVectors(b.pos, a.pos);
          const dist = diff.length();
          const minDist = a.radius + b.radius;
          if (dist > 0.0001 && dist < minDist) {
            const nx = diff.x / dist;
            const ny = diff.y / dist;
            const nz = diff.z / dist;
            const overlap = minDist - dist;
            const totalMass = a.mass + b.mass;
            const aShare = b.mass / totalMass;
            const bShare = a.mass / totalMass;

            a.pos.x -= nx * overlap * aShare;
            a.pos.y -= ny * overlap * aShare;
            a.pos.z -= nz * overlap * aShare;
            b.pos.x += nx * overlap * bShare;
            b.pos.y += ny * overlap * bShare;
            b.pos.z += nz * overlap * bShare;

            relVel.subVectors(b.vel, a.vel);
            const velAlongNormal = relVel.x * nx + relVel.y * ny + relVel.z * nz;
            if (velAlongNormal < 0) {
              const jImpulse = (-(1 + restitution) * velAlongNormal) / (1 / a.mass + 1 / b.mass);
              a.vel.x -= (jImpulse / a.mass) * nx;
              a.vel.y -= (jImpulse / a.mass) * ny;
              a.vel.z -= (jImpulse / a.mass) * nz;
              b.vel.x += (jImpulse / b.mass) * nx;
              b.vel.y += (jImpulse / b.mass) * ny;
              b.vel.z += (jImpulse / b.mass) * nz;
            }
          }
        }
      }

      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        if (!b) continue;
        dummy.position.copy(b.pos);
        dummy.scale.setScalar(b.radius);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    let rafId = 0;
    const renderFrame = () => {
      if (!renderer) return;
      stepPhysics();
      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    for (let k = 0; k < 55; k += 1) {
      stepPhysics();
    }
    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      ro.disconnect();
      geometry.dispose();
      material.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [colors, count, followCursor, friction, gravity, wallBounce]);

  return <div ref={containerRef} aria-hidden="true" className={className} />;
}
