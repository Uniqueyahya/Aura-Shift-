import React from 'react';
import { View, StyleSheet } from 'react-native';
import { GameEngine } from '../GameEngine';
import { Theme } from '../theme';
import { GameState, ObstacleType } from '../types';

interface GameRendererProps {
  engine: GameEngine;
  width: number;
  height: number;
}

export const GameRenderer: React.FC<GameRendererProps> = ({ engine, width, height }) => {
  const renderPlayer = () => {
    const { player, shielded } = engine;
    return (
      <View>
        {/* Trail */}
        {player.trail.map((pos, i) => {
          const scale = 1 - (i / player.trail.length) * 0.5;
          const r = player.radius * scale;
          const opacity = 0.3 * (1 - i / player.trail.length);
          return (
            <View
              key={`trail-${i}`}
              style={{
                position: 'absolute',
                left: pos.x - r,
                top: pos.y - r,
                width: r * 2,
                height: r * 2,
                borderRadius: r,
                backgroundColor: Theme.colors.player,
                opacity,
              }}
            />
          );
        })}

        {/* Main player circle */}
        <View
          style={{
            position: 'absolute',
            left: player.x - player.radius,
            top: player.y - player.radius,
            width: player.radius * 2,
            height: player.radius * 2,
            borderRadius: player.radius,
            backgroundColor: Theme.colors.player,
            borderWidth: 2,
            borderColor: 'white',
            shadowColor: Theme.colors.player,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 12,
            elevation: 8,
          }}
        >
          {/* Inner highlight */}
          <View
            style={{
              position: 'absolute',
              left: player.radius * 0.25,
              top: player.radius * 0.25,
              width: player.radius * 0.4,
              height: player.radius * 0.4,
              borderRadius: player.radius * 0.2,
              backgroundColor: 'rgba(255,255,255,0.7)',
            }}
          />
        </View>

        {/* Shield ring */}
        {shielded && (
          <View
            style={{
              position: 'absolute',
              left: player.x - player.radius - 10,
              top: player.y - player.radius - 10,
              width: (player.radius + 10) * 2,
              height: (player.radius + 10) * 2,
              borderRadius: player.radius + 10,
              borderWidth: 3,
              borderColor: Theme.colors.playerShield,
              opacity: 0.6,
            }}
          />
        )}
      </View>
    );
  };

  const renderObstacles = () => {
    return engine.pools.allActive.map((obs) => {
      switch (obs.type) {
        case ObstacleType.laserGate: {
          if (obs.toggled) return null;
          const leftGap = obs.gapX - obs.gapSize / 2;
          const rightGap = obs.gapX + obs.gapSize / 2;
          return (
            <View key={obs.id}>
              {/* Left beam */}
              <View style={{
                position: 'absolute',
                left: 0,
                top: obs.y - 1.5,
                width: leftGap,
                height: 3,
                backgroundColor: Theme.colors.obsLaser,
                shadowColor: Theme.colors.obsLaser,
                shadowOpacity: 0.8,
                shadowRadius: 6,
                elevation: 4,
              }} />
              {/* Right beam */}
              <View style={{
                position: 'absolute',
                left: rightGap,
                top: obs.y - 1.5,
                width: width - rightGap,
                height: 3,
                backgroundColor: Theme.colors.obsLaser,
                shadowColor: Theme.colors.obsLaser,
                shadowOpacity: 0.8,
                shadowRadius: 6,
                elevation: 4,
              }} />
              {/* Gap markers */}
              <View style={{
                position: 'absolute',
                left: leftGap - 3,
                top: obs.y - 3,
                width: 6,
                height: 6,
                backgroundColor: Theme.colors.aura,
                borderRadius: 1,
              }} />
              <View style={{
                position: 'absolute',
                left: rightGap - 3,
                top: obs.y - 3,
                width: 6,
                height: 6,
                backgroundColor: Theme.colors.aura,
                borderRadius: 1,
              }} />
            </View>
          );
        }
        case ObstacleType.slidingWall:
          return (
            <View
              key={obs.id}
              style={{
                position: 'absolute',
                left: obs.x,
                top: obs.y,
                width: obs.wallWidth,
                height: obs.wallHeight,
                backgroundColor: Theme.colors.obsWall,
                borderRadius: 4,
                borderWidth: 2,
                borderColor: 'rgba(255,255,255,0.2)',
                shadowColor: Theme.colors.obsWall,
                shadowOpacity: 0.6,
                shadowRadius: 8,
                elevation: 4,
              }}
            />
          );
        case ObstacleType.rotatingBlade: {
          const arms = [];
          for (let i = 0; i < obs.armCount; i++) {
            const armAngle = obs.angle + (2 * Math.PI / obs.armCount) * i;
            const len = obs.armLength;
            const deg = (armAngle * 180) / Math.PI;
            arms.push(
              <View
                key={`blade-arm-${i}`}
                style={{
                  position: 'absolute',
                  left: obs.x - obs.armWidth / 2,
                  top: obs.y - obs.armWidth / 2,
                  width: len,
                  height: obs.armWidth,
                  backgroundColor: Theme.colors.obsBlade,
                  borderRadius: obs.armWidth / 2,
                  transform: [
                    { translateX: -obs.x + obs.x },
                    { rotate: `${deg}deg` },
                  ],
                  transformOrigin: `${obs.armWidth / 2}px ${obs.armWidth / 2}px`,
                }}
              />
            );
          }
          return (
            <View key={obs.id}>
              {arms}
              {/* Hub */}
              <View style={{
                position: 'absolute',
                left: obs.x - obs.hubRadius,
                top: obs.y - obs.hubRadius,
                width: obs.hubRadius * 2,
                height: obs.hubRadius * 2,
                borderRadius: obs.hubRadius,
                backgroundColor: Theme.colors.obsBlade,
                borderWidth: 2,
                borderColor: 'white',
              }} />
            </View>
          );
        }
        case ObstacleType.homingSpark:
          return (
            <View key={obs.id}>
              {/* Glow */}
              <View style={{
                position: 'absolute',
                left: obs.x - obs.sparkRadius - 4,
                top: obs.y - obs.sparkRadius - 4,
                width: (obs.sparkRadius + 4) * 2,
                height: (obs.sparkRadius + 4) * 2,
                borderRadius: obs.sparkRadius + 4,
                backgroundColor: Theme.colors.obsSpark,
                opacity: 0.3,
              }} />
              {/* Core */}
              <View style={{
                position: 'absolute',
                left: obs.x - obs.sparkRadius,
                top: obs.y - obs.sparkRadius,
                width: obs.sparkRadius * 2,
                height: obs.sparkRadius * 2,
                borderRadius: obs.sparkRadius,
                backgroundColor: Theme.colors.obsSpark,
                borderWidth: 2,
                borderColor: 'white',
              }} />
              {/* Inner dot */}
              <View style={{
                position: 'absolute',
                left: obs.x - obs.sparkRadius * 0.4,
                top: obs.y - obs.sparkRadius * 0.4,
                width: obs.sparkRadius * 0.8,
                height: obs.sparkRadius * 0.8,
                borderRadius: obs.sparkRadius * 0.4,
                backgroundColor: Theme.colors.accent,
              }} />
            </View>
          );
        default:
          return null;
      }
    });
  };

  return (
    <View style={[styles.container, { width, height }]}>
      {/* Frozen overlay */}
      {engine.state === GameState.frozen && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: Theme.colors.frozenOverlay }]} />
      )}
      {renderObstacles()}
      {renderPlayer()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
});
