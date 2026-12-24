import Phaser from 'phaser'
import { art, heroArt, type Player, weapons } from './model'
import type { SceneCommand } from './quiz'

const WIDTH = 1000
const left = 220,
  right = 772

// React owns the questions. The scene consumes one action at a time and keeps
// the same sprites and texture cache alive throughout a run.
export function mountStage(parent: HTMLElement, player: Player, moving: boolean, read: () => SceneCommand) {
  class Duel extends Phaser.Scene {
    private ninja!: Phaser.GameObjects.Container
    private target!: Phaser.GameObjects.Container
    private shield!: Phaser.GameObjects.Arc
    private water?: Phaser.GameObjects.Rectangle
    private doors: Phaser.GameObjects.Container[] = []
    private floor = 207
    private last?: SceneCommand

    preload() {
      this.load.image('hero', art(heroArt(player, true)))
      this.load.image('weapon', art(weapons[player.weapon].art))
      for (const key of [
        'shadow',
        'fox',
        'boss-0',
        'boss-1',
        'boss-2',
        'boss-3',
        'coin',
        'star',
        'chest',
        'shuriken',
      ])
        this.load.image(key, art(key))
    }

    private figure(key: string, height: number) {
      const img = this.add.image(0, 0, key).setOrigin(0.5, 1)
      return img.setScale(height / img.height).setFlipX(key === 'shadow')
    }

    private rock() {
      const gr = this.add.graphics()
      gr.fillStyle(0x303544).fillPoints(
        [
          { x: -69, y: 0 },
          { x: -77, y: -52 },
          { x: -45, y: -107 },
          { x: 21, y: -122 },
          { x: 69, y: -77 },
          { x: 72, y: -12 },
          { x: 45, y: 0 },
        ],
        true
      )
      gr.fillStyle(0x7486a2).fillTriangle(-76, -52, -43, -105, 20, -120)
      gr.fillStyle(0xb9c6cf).fillTriangle(-74, -53, 20, -120, -3, -47)
      gr.fillStyle(0x667797).fillTriangle(-3, -47, 20, -120, 66, -77)
      gr.fillStyle(0x4a5573).fillTriangle(-70, -50, -2, -47, -12, -3)
      gr.fillStyle(0x4a5573).fillTriangle(-2, -47, 67, -76, 39, -27)
      return gr
    }

    private stage(cmd: SceneCommand) {
      this.tweens.killAll()
      this.children.removeAll(true)
      this.doors = []
      this.water = undefined
      this.floor = [208, 222, 222, 228][cmd.theme]
      this.add.ellipse(left, this.floor, 158, 19, 0x071937, 0.45)
      this.ninja = this.add.container(left, this.floor, [this.figure('hero', 149)])
      this.shield = this.add
        .circle(left, this.floor - 75, 93, 0x47deff, 0.22)
        .setStrokeStyle(6, 0xc0ffff, 0.93)
        .setVisible(cmd.protected)
      this.target = this.add.container(right, this.floor)
      const obj = this.target
      obj.add(this.add.ellipse(0, 0, 145, 18, 0x08132b, 0.38))
      switch (cmd.target) {
        case 'water': {
          obj.add(this.add.rectangle(0, -64, 126, 129, 0x173e6b, 0.75).setStrokeStyle(6, 0xffdb82))
          this.water = this.add.rectangle(0, -3, 116, 120, 0x15dbff).setOrigin(0.5, 1).setScale(1, 0.06)
          obj.add(this.water)
          for (let i = 0; i < 4; i++) obj.add(this.add.rectangle(-48, -25 * (i + 1), 20, 3, 0xffffff))
          obj.add(this.add.rectangle(0, -131, 147, 15, 0x804423).setStrokeStyle(4, 0xf6b333))
          break
        }
        case 'stone':
          obj.add(this.rock())
          break
        case 'gate': {
          for (const dir of [-1, 1]) {
            const door = this.add.container(dir * 38, 0)
            door.add(this.add.rectangle(0, -70, 76, 140, 0xa8300f).setStrokeStyle(5, 0x531b09))
            for (const y of [-25, -117]) door.add(this.add.rectangle(0, y, 76, 10, 0x4c2c1f))
            door.add(this.add.circle(-dir * 20, -73, 7, 0xffb624).setStrokeStyle(2, 0xffdd7c))
            this.doors.push(door)
            obj.add(door)
          }
          obj.add(this.add.rectangle(0, -147, 217, 19, 0x27334a).setStrokeStyle(5, 0xf6ae2a))
          break
        }
        case 'bridge':
        case 'supply':
          obj.add(this.figure('chest', 87))
          break
        case 'star':
          obj.add(this.figure('star', 89).setY(-41))
          break
        default:
          obj.add(this.figure(cmd.target, cmd.max > 1 ? this.floor - 51 : 135))
      }
      if (moving) {
        this.tweens.add({
          targets: this.ninja,
          scaleY: 1.035,
          yoyo: true,
          repeat: -1,
          duration: 660,
          ease: 'Sine.inOut',
        })
        if (cmd.max || cmd.target === 'star')
          this.tweens.add({
            targets: obj,
            y: this.floor - (cmd.target === 'star' ? 18 : 5),
            yoyo: true,
            repeat: -1,
            duration: 780,
            ease: 'Sine.inOut',
          })
        this.tweens.add({
          targets: obj,
          alpha: { from: 0, to: 1 },
          scale: { from: 0.86, to: 1 },
          duration: 330,
          ease: 'Back.out',
        })
      }
    }

    private burst(x: number, y: number, good: boolean) {
      if (!moving) return
      for (let i = 0; i < 24; i++) {
        const r = Phaser.Math.FloatBetween(35, 156),
          a = (Math.PI * 2 * i) / 24
        const color = good
          ? [0xffffc0, 0xffd62c, 0xff9134, 0xffffff][i % 4]
          : [0xe61e47, 0xff5b36, 0xffb48c][i % 3]
        const particle = this.add.star(x, y, 4, 3, Phaser.Math.Between(6, 18), color)
        this.tweens.add({
          targets: particle,
          x: x + r * Math.cos(a),
          y: y + r * Math.sin(a),
          angle: 210,
          scale: 0,
          alpha: 0.2,
          duration: Phaser.Math.Between(310, 730),
          ease: 'Quad.out',
          onComplete: () => particle.destroy(),
        })
      }
      const ring = this.add.circle(x, y, 28, 0xffdd85, 0.3).setStrokeStyle(7, 0xfff8bd)
      this.tweens.add({ targets: ring, scale: 4.5, alpha: 0, duration: 345, onComplete: () => ring.destroy() })
    }

    private action(cmd: SceneCommand) {
      const success = cmd.hit === true
      const x = success ? right : left
      const obj = this.target
      const y = this.floor - 77
      if (!moving) {
        if (success) {
          if (cmd.target === 'bridge') this.ninja.x = 640
          if (cmd.target === 'water') this.water?.setScale(1, 1)
          else if (cmd.max > 0 && !cmd.hp) obj.setVisible(false)
          else if (!cmd.max) obj.y -= 32
        }
        return
      }
      this.tweens.killTweensOf([this.ninja, obj])
      obj.setAlpha(1).setScale(1)
      if (success && !cmd.max) {
        if (cmd.target === 'water') {
          this.tweens.add({
            targets: this.water!,
            scaleY: 1,
            duration: 620,
            ease: 'Sine.inOut',
            onComplete: () => this.burst(right, y - 40, true),
          })
        } else if (cmd.target === 'gate') {
          this.doors.forEach((d, i) =>
            this.tweens.add({ targets: d, x: i ? 115 : -115, duration: 500, ease: 'Cubic.out' })
          )
          this.tweens.add({
            targets: this.ninja,
            x: right - 45,
            delay: 190,
            duration: 580,
            ease: 'Cubic.inOut',
            onComplete: () => this.burst(right, y, true),
          })
        } else if (cmd.target === 'stone') {
          this.tweens.add({
            targets: this.ninja,
            x: right - 100,
            duration: 340,
            onComplete: () => {
              this.burst(right, y, true)
              this.tweens.add({
                targets: obj,
                x: right + 29,
                y: this.floor - 104,
                angle: 18,
                duration: 300,
                ease: 'Back.out',
              })
            },
          })
        } else {
          this.tweens.add({ targets: this.ninja, x: right - 90, duration: 620, ease: 'Sine.inOut' })
          this.tweens.add({
            targets: this.ninja,
            y: this.floor - 21,
            yoyo: true,
            duration: 78,
            repeat: 3,
            ease: 'Sine.out',
          })
          this.tweens.add({
            targets: obj,
            delay: 470,
            scale: 0,
            y: y - 50,
            duration: 245,
            onStart: () => this.burst(right, y, true),
          })
        }
        return
      }
      const attacker = success ? this.ninja : obj
      const defender = success ? obj : this.ninja
      const sign = success ? 1 : -1
      if (success || cmd.max) {
        this.tweens.add({
          targets: attacker,
          x: attacker.x + sign * 112,
          angle: sign * 7,
          duration: 145,
          ease: 'Quad.out',
          yoyo: true,
        })
        const shot = this.add
          .image(success ? left + 62 : right - 62, y, success ? 'weapon' : 'shuriken')
          .setDisplaySize(70, 70)
        this.tweens.add({
          targets: shot,
          x,
          angle: sign * 500,
          duration: 280,
          ease: 'Quad.in',
          onComplete: () => shot.destroy(),
        })
      }
      this.tweens.add({
        targets: defender,
        delay: 270,
        x: x + sign * 28,
        angle: sign * 11,
        duration: 96,
        yoyo: true,
        ease: 'Sine.out',
        onStart: () => {
          this.burst(x, y, success)
          this.cameras.main.shake(150, 0.008)
          if (success && !cmd.hp) {
            this.tweens.add({ targets: defender, scale: 0, alpha: 0, delay: 122, duration: 248 })
            const coin = this.add.image(right, y, 'coin').setDisplaySize(58, 58).setAlpha(0)
            this.tweens.add({ targets: coin, y: y - 54, alpha: 1, delay: 131, ease: 'Back.out', duration: 380 })
          }
        },
      })
    }

    update() {
      const cmd = read()
      if (!this.last || this.last.index !== cmd.index || (cmd.hit === null && this.last.hit !== null))
        this.stage(cmd)
      this.shield.visible = cmd.protected
      if (cmd.hit !== null && this.last?.hit == null) this.action(cmd)
      this.last = cmd
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent,
    width: WIDTH,
    height: 250,
    scene: Duel,
    transparent: true,
    banner: false,
    loader: { imageLoadType: 'HTMLImageElement' },
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    fps: { target: 45 },
  })
  return () => game.destroy(true)
}
