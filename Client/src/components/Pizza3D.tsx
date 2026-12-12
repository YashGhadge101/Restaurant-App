import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * A lightweight, code-drawn 3D pizza (no external model file needed).
 * It slowly spins, floats, and tilts towards the mouse.
 */
const Pizza3D = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 2.6, 8.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    mount.appendChild(renderer.domElement);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const warmLight = new THREE.PointLight(0xff8c42, 18, 20);
    warmLight.position.set(-4, 2, 4);
    scene.add(warmLight);

    const material = (
      color: number,
      roughness = 0.55,
      metalness = 0
    ) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });

    // Tilt group (faces the camera) -> spin group (rotates the pizza)
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.x = 0.62;
    scene.add(tiltGroup);
    const pizza = new THREE.Group();
    tiltGroup.add(pizza);

    // Plate
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(2.75, 2.45, 0.12, 64),
      material(0x1f2937, 0.35, 0.25)
    );
    plate.position.y = -0.34;
    pizza.add(plate);
    const plateRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.72, 0.05, 16, 96),
      material(0xf59e0b, 0.3, 0.45)
    );
    plateRim.rotation.x = Math.PI / 2;
    plateRim.position.y = -0.28;
    pizza.add(plateRim);

    // Crust base + puffy edge
    const crust = new THREE.Mesh(
      new THREE.CylinderGeometry(2.25, 2.25, 0.3, 64),
      material(0xd99a4e, 0.8)
    );
    pizza.add(crust);
    const crustEdge = new THREE.Mesh(
      new THREE.TorusGeometry(2.12, 0.27, 20, 96),
      material(0xe3a857, 0.75)
    );
    crustEdge.rotation.x = Math.PI / 2;
    crustEdge.position.y = 0.1;
    pizza.add(crustEdge);

    // Tomato sauce + cheese
    const sauce = new THREE.Mesh(
      new THREE.CylinderGeometry(2.02, 2.02, 0.1, 64),
      material(0xc0392b, 0.65)
    );
    sauce.position.y = 0.17;
    pizza.add(sauce);
    const cheese = new THREE.Mesh(
      new THREE.CylinderGeometry(1.94, 1.94, 0.12, 64),
      material(0xf6b73c, 0.45)
    );
    cheese.position.y = 0.23;
    pizza.add(cheese);

    // Cheese drips over the edge
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + 0.3;
      const drip = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 16, 16),
        material(0xf6b73c, 0.45)
      );
      drip.scale.set(1, 1.7, 1);
      drip.position.set(
        Math.cos(angle) * 1.98,
        0.05,
        Math.sin(angle) * 1.98
      );
      pizza.add(drip);
    }

    // Pepperoni
    const pepperoniPositions: Array<[number, number]> = [
      [0, 0],
      [1.05, 0.55],
      [-1.05, 0.55],
      [1.05, -0.75],
      [-1.05, -0.75],
      [0, 1.25],
      [0.55, -1.35],
      [-0.65, -1.3],
      [1.45, -0.1],
      [-1.45, -0.1],
    ];
    pepperoniPositions.forEach(([x, z]) => {
      const pepperoni = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.09, 32),
        material(0xb7372f, 0.5)
      );
      pepperoni.position.set(x, 0.33, z);
      pizza.add(pepperoni);
      const centre = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.1, 32),
        material(0x922b24, 0.55)
      );
      centre.position.set(x, 0.34, z);
      pizza.add(centre);
    });

    // Basil leaves
    const basilPositions: Array<[number, number, number]> = [
      [0.65, 1.05, 0.4],
      [-0.7, 1.1, 1.2],
      [1.35, 0.85, 2.1],
      [-1.4, 0.75, 0.9],
      [0.35, -0.65, 1.7],
      [-0.4, -0.55, 2.8],
      [1.15, -1.25, 0.2],
      [-1.2, -1.2, 1.5],
    ];
    basilPositions.forEach(([x, z, rotation]) => {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 20, 16),
        material(0x2e8b57, 0.6)
      );
      leaf.scale.set(1, 0.22, 0.55);
      leaf.position.set(x, 0.36, z);
      leaf.rotation.y = rotation;
      pizza.add(leaf);
    });

    // Capsicum arcs + onion rings
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2 + 0.7;
      const capsicum = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.045, 10, 24, Math.PI * 1.25),
        material(0x27ae60, 0.5)
      );
      capsicum.rotation.x = Math.PI / 2;
      capsicum.rotation.z = angle;
      capsicum.position.set(
        Math.cos(angle) * 1.35,
        0.38,
        Math.sin(angle) * 1.35
      );
      pizza.add(capsicum);
    }
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + 0.2;
      const onion = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.028, 10, 32),
        material(0xe9d5ff, 0.4)
      );
      onion.rotation.x = Math.PI / 2;
      onion.position.set(
        Math.cos(angle) * 0.85,
        0.39,
        Math.sin(angle) * 0.85
      );
      pizza.add(onion);
    }

    // Floating ingredients around the pizza
    const floaters: Array<{
      mesh: THREE.Object3D;
      baseY: number;
      phase: number;
      spin: number;
    }> = [];
    const addFloater = (
      mesh: THREE.Object3D,
      x: number,
      y: number,
      z: number,
      phase: number
    ) => {
      mesh.position.set(x, y, z);
      scene.add(mesh);
      floaters.push({ mesh, baseY: y, phase, spin: 0.4 + phase * 0.08 });
    };

    // Tomatoes
    [[-3.3, 1.5, -0.5], [3.35, 1.15, -0.3], [-3.05, -1.45, 0.4]].forEach(
      ([x, y, z], index) => {
        const tomato = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.SphereGeometry(0.34, 28, 24),
          material(0xe23b2e, 0.35)
        );
        body.scale.y = 0.88;
        tomato.add(body);
        const stem = new THREE.Mesh(
          new THREE.ConeGeometry(0.16, 0.22, 8),
          material(0x2e8b57, 0.6)
        );
        stem.position.y = 0.34;
        tomato.add(stem);
        addFloater(tomato, x, y, z, index * 1.7);
      }
    );

    // Cheese cubes
    [[3.15, -1.35, 0.3], [-3.45, 0.15, 0.2], [2.85, 2.05, -0.8]].forEach(
      ([x, y, z], index) => {
        const cube = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, 0.42, 0.42),
          material(0xffc94d, 0.45)
        );
        cube.rotation.set(0.5, 0.8, 0.3);
        addFloater(cube, x, y, z, index * 2.1 + 0.6);
      }
    );

    // Basil leaves in the air
    [[-2.55, 2.25, -0.4], [3.55, 0.15, 0.5], [-3.6, -0.75, -0.2]].forEach(
      ([x, y, z], index) => {
        const leaf = new THREE.Mesh(
          new THREE.SphereGeometry(0.34, 20, 16),
          material(0x35a065, 0.6)
        );
        leaf.scale.set(1, 0.2, 0.55);
        leaf.rotation.set(0.6, index, 0.4);
        addFloater(leaf, x, y, z, index * 1.3 + 1.1);
      }
    );

    // Golden sparkle particles
    const particleCount = 90;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 8.5;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
      particlePositions[i * 3 + 2] = -1.5 + Math.random() * 2;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xffb347,
        size: 0.055,
        transparent: true,
        opacity: 0.85,
      })
    );
    scene.add(particles);

    // Mouse parallax
    let targetTiltX = 0.62;
    let targetTiltZ = 0;
    const onPointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      targetTiltX = 0.62 + y * 0.14;
      targetTiltZ = -x * 0.12;
    };
    const onPointerLeave = () => {
      targetTiltX = 0.62;
      targetTiltZ = 0;
    };
    mount.addEventListener("pointermove", onPointerMove);
    mount.addEventListener("pointerleave", onPointerLeave);

    const resize = () => {
      const width = mount.clientWidth || 1;
      const height = mount.clientHeight || 1;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    const clock = new THREE.Clock();
    let animationFrame = 0;
    const animate = () => {
      animationFrame = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const speed = prefersReducedMotion ? 0 : 1;

      pizza.rotation.y = elapsed * 0.45 * speed;
      tiltGroup.position.y = Math.sin(elapsed * 1.4) * 0.14 * speed;
      tiltGroup.rotation.x +=
        (targetTiltX - tiltGroup.rotation.x) * 0.055;
      tiltGroup.rotation.z +=
        (targetTiltZ - tiltGroup.rotation.z) * 0.055;

      floaters.forEach(({ mesh, baseY, phase, spin }) => {
        mesh.position.y =
          baseY + Math.sin(elapsed * 1.5 + phase) * 0.18 * speed;
        mesh.rotation.y += 0.008 * spin * speed;
        mesh.rotation.x += 0.004 * spin * speed;
      });
      particles.rotation.y = elapsed * 0.035 * speed;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      mount.removeEventListener("pointermove", onPointerMove);
      mount.removeEventListener("pointerleave", onPointerLeave);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          const objectMaterial = object.material;
          if (Array.isArray(objectMaterial)) {
            objectMaterial.forEach((item) => item.dispose());
          } else {
            objectMaterial.dispose();
          }
        }
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Rotating 3D pizza"
      role="img"
    />
  );
};

export default Pizza3D;
