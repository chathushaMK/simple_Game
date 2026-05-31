import { useEffect, useRef } from "react";
import Phaser from "phaser";

class HuntScene extends Phaser.Scene {
  constructor() {
    super("hunt-scene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#0f0a1e");

    // Subtle animated star field
    const stars = [];
    for (let i = 0; i < 60; i += 1) {
      const x = Phaser.Math.Between(0, this.scale.width);
      const y = Phaser.Math.Between(0, this.scale.height);
      const radius = Phaser.Math.FloatBetween(0.6, 1.8);
      const star = this.add.circle(x, y, radius, 0xf8fafc, 0.7);
      stars.push(star);
    }

    this.tweens.add({
      targets: stars,
      alpha: { from: 0.3, to: 0.9 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      stagger: 20,
    });

    const glow = this.add.circle(this.scale.width * 0.2, this.scale.height * 0.15, 140, 0x7c3aed, 0.25);
    this.tweens.add({
      targets: glow,
      alpha: { from: 0.15, to: 0.35 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
    });

    this.scale.on("resize", this.handleResize, this);
  }

  handleResize(gameSize) {
    const { width, height } = gameSize;
    this.cameras.resize(width, height);
  }
}

export default function HuntPhaserCanvas({ isActive }) {
  const containerRef = useRef(null);
  const gameRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: containerRef.current.clientWidth || 800,
      height: containerRef.current.clientHeight || 600,
      backgroundColor: "#0f0a1e",
      scene: HuntScene,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      fps: { target: 60, forceSetTimeOut: true },
    });

    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!gameRef.current) return;
    if (isActive) {
      gameRef.current.scene.resume("hunt-scene");
      gameRef.current.loop.wake();
    } else {
      gameRef.current.scene.pause("hunt-scene");
      gameRef.current.loop.sleep();
    }
  }, [isActive]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        zIndex: 0,
      }}
    />
  );
}
