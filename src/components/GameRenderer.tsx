import React, { useMemo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { GameEngine } from '../GameEngine';
import { Theme } from '../theme';
import { GameState, ObstacleType } from '../types';
import { Obstacle } from '../entities/Obstacle';

interface GameRendererProps {
  engine: GameEngine;
  width: number;
  height: number;
}

// ── Pre-allocated static styles (avoids per-frame object creation) ──────────

const trailBaseStyle: ViewStyle = {
  position: 'absolute',
  backgroundColor: Theme.colors.player,
};

const playerHighlightStyle: ViewStyle = {
  position: 'absolute',
  backgroundColor: 'rgba(255,255,255,0.7)',
};

const laserBeamStyle: ViewStyle = {
  position: 'absolute',
  height: 3,
  backgroundColor: Theme.colors.obsLaser,
  shadowColor: Theme.colors.obsLaser,
  shadowOpacity: 0.8,
  shadowRadius: 6,
  elevation: 4,
};

const gapMarkerBase: ViewStyle = {
  position: 'absolute',
  width: 6,
  height: 6,
  backgroundColor: Theme.colors.aura,
  borderRadius: 1,
};

const wallBaseStyle: ViewStyle = {
  position: 'absolute',
  backgroundColor: Theme.colors.obsWall,
  borderRadius: 4,
  borderWidth: 2,
  borderColor: 'rgba(255,255,255,0.2)',
  shadowColor: Theme.colors.obsWall,
  shadowOpacity: 0.6,
  shadowRadius: 8,
  elevation: 4,
};

const bladeArmBase: ViewStyle = {
  position: 'absolute',
  backgroundColor: Theme.colors.obsBlade,
};

const bladeHubBase: ViewStyle = {
  position: 'absolute',
  backgroundColor: Theme.colors.obsBlade,
  borderWidth: 2,
  borderColor: 'white',
};

const sparkGlowBase: ViewStyle = {
  position: 'absolute',
  backgroundColor: Theme.colors.obsSpark,
  opacity: 0.3,
};

const sparkCoreBase: ViewStyle = {
  position: 'absolute',
  backgroundColor: Theme.colors.obsSpark,
  borderWidth: 2,
  borderColor: 'white',
};

const sparkDotBase: ViewStyle = {
  position: 'absolute',
  backgroundColor: Theme.colors.accent,
};

// ── Component ────────────────────────────────────────────────────────────────

export const GameRenderer: React.FC<GameRendererProps> = ({ engine, width, height }) => {

  // Memoize static player styles that depend on radius
  const playerStyles = useMemo(() => {
    const r = engine.player.radius;
    return {
      main: {
        position: 'absolute' as const,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        backgroundColor: Theme.colors.player,
        borderWidth: 2,
        borderColor: 'white',
        shadowColor: Theme.colors.player,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 12,
        elevation: 8,
      },
      shield: {
        position: 'absolute' as const,
        width: (r + 10) * 2,
        height: (r + 10) * 2,
        borderRadius: r + 10,
        borderWidth: 3,
        borderColor: Theme.colors.playerShield,
        opacity: 0.6,
      },
      highlight: {
        ...playerHighlightStyle,
        left: r * 0.25,
        top: r * 0.25,
        width: r * 0.4,
        height: r * 0.4,
        borderRadius: r * 0.2,
      },
    };
  }, [engine.player.radius]);

  const renderPlayer = () => {
    const { player, shielded } = engine;
    const r = player.radius;
    return (
      <View>
        {/* Trail */}
        {player.trail.map((pos, i) => {
          const scale = 1 - (i / player.trail.length) * 0.5;
          const tr = r * scale;
          const opacity = 0.3 * (1 - i / player.trail.length);
          return (
            <View
              key={`trail-${i}`}
              style={{
                ...trailBaseStyle,
                left: pos.x - tr,
                top: pos.y - tr,
                width: tr * 2,
                height: tr * 2,
                borderRadius: tr,
                opacity,
              }}
            />
          );
        })}

        {/* Main player circle */}
        <View
          style={{
            ...playerStyles.main,
            left: player.x - r,
            top: player.y - r,
          }}
        >
          <View style={playerStyles.highlight} />
        </View>

        {/* Shield ring */}
        {shielded && (
          <View
            style={{
              ...playerStyles.shield,
              left: player.x - r - 10,
              top: player.y - r - 10,
            }}
          />
        )}
      </View>
    );
  };

  const renderLaserGate = (obs: Obstacle) => {
    if (obs.toggled) return null;
    const leftGap = obs.gapX - obs.gapSize / 2;
    const rightGap = obs.gapX + obs.gapSize / 2;
    return (
      <View key={obs.id}>
        <View style={{ ...laserBeamStyle, left: 0, top: obs.y - 1.5, width: leftGap }} />
        <View style={{ ...laserBeamStyle, left: rightGap, top: obs.y - 1.5, width: width - rightGap }} />
        <View style={{ ...gapMarkerBase, left: leftGap - 3, top: obs.y - 3 }} />
        <View style={{ ...gapMarkerBase, left: rightGap - 3, top: obs.y - 3 }} />
      </View>
    );
  };

  const renderSlidingWall = (obs: Obstacle) => (
    <View
      key={obs.id}
      style={{
        ...wallBaseStyle,
        left: obs.x,
        top: obs.y,
        width: obs.wallWidth,
        height: obs.wallHeight,
      }}
    />
  );

  const renderRotatingBlade = (obs: Obstacle) => {
    const arms = [];
    for (let i = 0; i < obs.armCount; i++) {
      const armAngle = obs.angle + (2 * Math.PI / obs.armCount) * i;
      const deg = (armAngle * 180) / Math.PI;
      arms.push(
        <View
          key={`blade-arm-${i}`}
          style={{
            ...bladeArmBase,
            left: obs.x,
            top: obs.y - obs.armWidth / 2,
            width: obs.armLength,
            height: obs.armWidth,
            borderRadius: obs.armWidth / 2,
            transform: [{ rotate: `${deg}deg` }],
            // Rotate from the left-center (hub position) so visuals match collision math
            transformOrigin: '0% 50%',
          }}
        />
      );
    }
    return (
      <View key={obs.id}>
        {arms}
        <View style={{
          ...bladeHubBase,
          left: obs.x - obs.hubRadius,
          top: obs.y - obs.hubRadius,
          width: obs.hubRadius * 2,
          height: obs.hubRadius * 2,
          borderRadius: obs.hubRadius,
        }} />
      </View>
    );
  };

  const renderHomingSpark = (obs: Obstacle) => {
    const sr = obs.sparkRadius;
    return (
      <View key={obs.id}>
        <View style={{
          ...sparkGlowBase,
          left: obs.x - sr - 4,
          top: obs.y - sr - 4,
          width: (sr + 4) * 2,
          height: (sr + 4) * 2,
          borderRadius: sr + 4,
        }} />
        <View style={{
          ...sparkCoreBase,
          left: obs.x - sr,
          top: obs.y - sr,
          width: sr * 2,
          height: sr * 2,
          borderRadius: sr,
        }} />
        <View style={{
          ...sparkDotBase,
          left: obs.x - sr * 0.4,
          top: obs.y - sr * 0.4,
          width: sr * 0.8,
          height: sr * 0.8,
          borderRadius: sr * 0.4,
        }} />
      </View>
    );
  };

  const renderObstacles = () => {
    return engine.pools.allActive.map((obs) => {
      switch (obs.type) {
        case ObstacleType.laserGate:    return renderLaserGate(obs);
        case ObstacleType.slidingWall:  return renderSlidingWall(obs);
        case ObstacleType.rotatingBlade: return renderRotatingBlade(obs);
        case ObstacleType.homingSpark:  return renderHomingSpark(obs);
        default: return null;
      }
    });
  };

  return (
    <View style={[styles.container, { width, height }]}>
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
