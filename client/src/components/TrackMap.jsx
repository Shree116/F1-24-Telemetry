import { useEffect, useRef, useState } from 'react';
import './TrackMap.css';

const TrackMap = ({ motion, lapData, participants }) => {
  const canvasRef = useRef(null);
  const [trackPoints, setTrackPoints] = useState([]);
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [fullTrackCollected, setFullTrackCollected] = useState(false);
  const [currentTrackId, setCurrentTrackId] = useState(null);

  // Load saved track from localStorage on mount
  useEffect(() => {
    if (!motion?.m_header?.m_trackId) return;
    
    const trackId = motion.m_header.m_trackId;
    setCurrentTrackId(trackId);
    
    const savedTrackKey = `f1_track_${trackId}`;
    const savedTrack = localStorage.getItem(savedTrackKey);
    
    if (savedTrack) {
      try {
        const parsedTrack = JSON.parse(savedTrack);
        setTrackPoints(parsedTrack.points);
        setFullTrackCollected(true);
        console.log(`✅ Loaded saved track for Track ID ${trackId} (${parsedTrack.points.length} points)`);
      } catch (error) {
        console.error('Failed to load saved track:', error);
      }
    }
  }, [motion?.m_header?.m_trackId]);

  // Collect track points from player car's path
  useEffect(() => {
    if (!motion?.m_carMotionData || !lapData?.m_lapData) return;

    const playerCar = motion.m_carMotionData[0];
    const playerLapData = lapData.m_lapData[0];
    
    if (!playerCar || !playerLapData) return;

    const currentDistance = playerLapData.m_lapDistance;
    const point = {
      x: playerCar.m_worldPositionX,
      z: playerCar.m_worldPositionZ,
      distance: currentDistance
    };

    setTrackPoints(prev => {
      if (prev.length === 0) return [point];

      const lastPoint = prev[prev.length - 1];
      const dx = point.x - lastPoint.x;
      const dz = point.z - lastPoint.z;
      const distanceSq = dx * dx + dz * dz;

      if (distanceSq > 100) {
        const newPoints = [...prev, point];
        
        // Check if we've completed a lap (distance wraps back to start)
        if (prev.length > 100 && currentDistance < 100 && lastPoint.distance > 1000) {
          setFullTrackCollected(true);
          const finalPoints = newPoints.slice(0, 1200);
          
          // Save track to localStorage
          if (currentTrackId !== null) {
            const savedTrackKey = `f1_track_${currentTrackId}`;
            const trackData = {
              trackId: currentTrackId,
              points: finalPoints,
              savedAt: new Date().toISOString(),
              pointCount: finalPoints.length
            };
            localStorage.setItem(savedTrackKey, JSON.stringify(trackData));
            console.log(`💾 Saved track map for Track ID ${currentTrackId} (${finalPoints.length} points)`);
          }
          
          return finalPoints;
        }
        
        // If full track collected, maintain the full track layout
        if (fullTrackCollected) {
          return newPoints.length > 1200 ? newPoints.slice(newPoints.length - 1200) : newPoints;
        }
        
        // Before full lap, keep collecting more points
        if (newPoints.length >= 800) {
          return newPoints.slice(1);
        }
        return newPoints;
      }

      return prev;
    });
  }, [motion, lapData, fullTrackCollected, currentTrackId]);

  // Function to clear saved track (for testing/remapping)
  const clearSavedTrack = () => {
    if (currentTrackId !== null) {
      const savedTrackKey = `f1_track_${currentTrackId}`;
      localStorage.removeItem(savedTrackKey);
      setTrackPoints([]);
      setFullTrackCollected(false);
      console.log(`🗑️ Cleared saved track for Track ID ${currentTrackId}`);
    }
  };

  // Mouse wheel zoom (Google Maps style)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (e) => {
      e.preventDefault();
      const zoomSpeed = 0.1;
      const direction = e.deltaY > 0 ? -1 : 1;
      setZoom(prev => Math.max(0.5, Math.min(5, prev + direction * zoomSpeed)));
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, []);

  // Pan support (drag to pan like Google Maps)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleMouseDown = (e) => {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      setPanOffset(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }));
      setDragStart({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart]);

  useEffect(() => {
    if (!canvasRef.current || !motion?.m_carMotionData || trackPoints.length < 5) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;

    // Clear canvas with dark background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    // Add subtle grid pattern (Google Maps style)
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.03)';
    ctx.lineWidth = 0.5;
    const gridSize = 40;
    for (let i = 0; i < width; i += gridSize) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let i = 0; i < height; i += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    const playerCar = motion.m_carMotionData[0];
    if (!playerCar) return;

    // Player-centric view (player positioned lower to show track ahead)
    const centerX = width / 2;
    const centerY = height * 0.75; // Player at 75% down to show more track ahead

    // Player car heading/yaw
    const playerYaw = playerCar.m_yaw || 0;

    // Calculate zoom/scale based on track points spread
    let minX = Infinity, maxX = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    
    trackPoints.forEach(point => {
      minX = Math.min(minX, point.x);
      maxX = Math.max(maxX, point.x);
      minZ = Math.min(minZ, point.z);
      maxZ = Math.max(maxZ, point.z);
    });

    const trackWidth = maxX - minX;
    const trackHeight = maxZ - minZ;
    const maxDim = Math.max(trackWidth, trackHeight);
    const baseScale = Math.min(width, height) * 0.35 / (maxDim / 2 + 100);
    const scale = baseScale * zoom;

    // Helper: convert world coords to rotated canvas coords (player-centric)
    const worldToRotatedCanvas = (x, z) => {
      const relX = x - playerCar.m_worldPositionX;
      const relZ = z - playerCar.m_worldPositionZ;

      const cos = Math.cos(-playerYaw);
      const sin = Math.sin(-playerYaw);
      const rotX = relX * cos - relZ * sin;
      const rotZ = relX * sin + relZ * cos;

      return {
        x: centerX + rotX * scale + panOffset.x,
        y: centerY - rotZ * scale + panOffset.y
      };
    };

    // Draw track with realistic F1 visuals
    if (trackPoints.length > 1) {
      // Layer 0: Track shadow (extra depth)
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.lineWidth = 26 * zoom;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      trackPoints.forEach((point, index) => {
        const pos = worldToRotatedCanvas(point.x, point.z);
        if (index === 0) {
          ctx.moveTo(pos.x + 3, pos.y + 3);
        } else {
          ctx.lineTo(pos.x + 3, pos.y + 3);
        }
      });
      ctx.stroke();

      // Layer 1: Dark asphalt base
      ctx.strokeStyle = '#0f0f0f';
      ctx.lineWidth = 22 * zoom;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 15;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      ctx.beginPath();
      trackPoints.forEach((point, index) => {
        const pos = worldToRotatedCanvas(point.x, point.z);
        if (index === 0) {
          ctx.moveTo(pos.x, pos.y);
        } else {
          ctx.lineTo(pos.x, pos.y);
        }
      });
      ctx.stroke();

      // Layer 2: White dashed center lines
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 5]);
      ctx.shadowColor = 'rgba(255, 255, 255, 0.3)';
      ctx.shadowBlur = 4;
      ctx.globalAlpha = 0.7;

      ctx.beginPath();
      trackPoints.forEach((point, index) => {
        const pos = worldToRotatedCanvas(point.x, point.z);
        if (index === 0) {
          ctx.moveTo(pos.x, pos.y);
        } else {
          ctx.lineTo(pos.x, pos.y);
        }
      });
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Layer 3: Track edge highlights
      ctx.strokeStyle = '#2a2a2a';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 0;

      ctx.beginPath();
      trackPoints.forEach((point, index) => {
        const pos = worldToRotatedCanvas(point.x, point.z);
        if (index === 0) {
          ctx.moveTo(pos.x, pos.y);
        } else {
          ctx.lineTo(pos.x, pos.y);
        }
      });
      ctx.stroke();

      // Layer 4: Yellow safety stripes on edges
      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;

      ctx.beginPath();
      trackPoints.forEach((point, index) => {
        const pos = worldToRotatedCanvas(point.x, point.z);
        if (index === 0) {
          ctx.moveTo(pos.x - 9, pos.y);
        } else {
          ctx.lineTo(pos.x - 9, pos.y);
        }
      });
      ctx.stroke();

      ctx.beginPath();
      trackPoints.forEach((point, index) => {
        const pos = worldToRotatedCanvas(point.x, point.z);
        if (index === 0) {
          ctx.moveTo(pos.x + 9, pos.y);
        } else {
          ctx.lineTo(pos.x + 9, pos.y);
        }
      });
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
    }

    // Draw all cars relative to player
    motion.m_carMotionData.forEach((car, index) => {
      if (!car || car.m_worldPositionX === undefined) return;

      const pos = worldToRotatedCanvas(car.m_worldPositionX, car.m_worldPositionZ);
      const isPlayer = index === 0;
      const carPosition = lapData?.m_lapData?.[index]?.m_carPosition || index + 1;

      if (isPlayer) {
        // PLAYER CAR - Premium arrow indicator
        ctx.save();
        ctx.translate(pos.x, pos.y);
        
        // Arrow glow effect
        ctx.shadowColor = 'rgba(255, 221, 0, 0.6)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        // Glow background
        ctx.fillStyle = 'rgba(255, 221, 0, 0.15)';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffdd00';
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 2.5;

        // Arrow pointing forward (larger)
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(-10, 10);
        ctx.lineTo(-4, 6);
        ctx.lineTo(4, 6);
        ctx.lineTo(10, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Center circle
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#ffdd00';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Position number
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#000';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(carPosition.toString(), 0, 0);

        ctx.restore();
      } else {
        // Don't show other cars - focus on player only
        return;
      }
    });

    ctx.shadowBlur = 0;

    // Mini overview in top-right corner
    if (trackPoints.length > 20) {
      const miniSize = 100;
      const miniX = width - miniSize - 15;
      const miniY = 15;

      // Mini map background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.strokeStyle = '#00d4ff';
      ctx.lineWidth = 2;
      ctx.fillRect(miniX, miniY, miniSize, miniSize);
      ctx.strokeRect(miniX, miniY, miniSize, miniSize);

      // Calculate mini map scale
      const miniScale = miniSize * 0.4 / (maxDim / 2 + 100);

      // Draw mini track
      ctx.strokeStyle = '#1a8080';
      ctx.lineWidth = 1;
      ctx.beginPath();
      trackPoints.forEach((point, index) => {
        const relX = point.x - playerCar.m_worldPositionX;
        const relZ = point.z - playerCar.m_worldPositionZ;
        const miniPosX = miniX + miniSize / 2 + relX * miniScale;
        const miniPosY = miniY + miniSize / 2 - relZ * miniScale;
        
        if (index === 0) {
          ctx.moveTo(miniPosX, miniPosY);
        } else {
          ctx.lineTo(miniPosX, miniPosY);
        }
      });
      ctx.stroke();

      // Draw all cars in mini map
      motion.m_carMotionData.forEach((car, index) => {
        if (!car || car.m_worldPositionX === undefined) return;
        if (index !== 0) return; // Only show player

        const relX = car.m_worldPositionX - playerCar.m_worldPositionX;
        const relZ = car.m_worldPositionZ - playerCar.m_worldPositionZ;
        const miniPosX = miniX + miniSize / 2 + relX * miniScale;
        const miniPosY = miniY + miniSize / 2 - relZ * miniScale;

        ctx.fillStyle = '#ffdd00';
        ctx.beginPath();
        ctx.arc(miniPosX, miniPosY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Center indicator
      ctx.strokeStyle = '#ffdd00';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;
      const centerMiniX = miniX + miniSize / 2;
      const centerMiniY = miniY + miniSize / 2;
      ctx.beginPath();
      ctx.moveTo(centerMiniX - 3, centerMiniY);
      ctx.lineTo(centerMiniX + 3, centerMiniY);
      ctx.moveTo(centerMiniX, centerMiniY - 3);
      ctx.lineTo(centerMiniX, centerMiniY + 3);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // HUD Elements
    ctx.fillStyle = 'rgba(0, 212, 255, 0.9)';
    ctx.font = 'bold 10px Courier New';
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0, 212, 255, 0.3)';
    ctx.shadowBlur = 4;
    ctx.fillText(`ZOOM: ${zoom.toFixed(2)}x`, 12, height - 38);
    ctx.fillText(`CAR 1 / POS ${lapData?.m_lapData?.[0]?.m_carPosition || 1}`, 12, height - 24);

    if (Math.abs(panOffset.x) > 2 || Math.abs(panOffset.y) > 2) {
      ctx.fillStyle = 'rgba(255, 221, 0, 0.8)';
      ctx.fillText(`PAN: (${panOffset.x.toFixed(0)}, ${panOffset.y.toFixed(0)})`, 12, height - 10);
    }

    // Top title
    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#00d4ff';
    ctx.shadowBlur = 10;
    
    const trackStatus = fullTrackCollected ? '✓ TRACK LOADED' : 'MAPPING TRACK...';
    const trackName = currentTrackId !== null ? ` | Track ${currentTrackId}` : '';
    const trackInfo = `${trackStatus}${trackName} | ${trackPoints.length} PTS`;
    ctx.fillText(trackInfo, width / 2, 22);
    
    // Instructions
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(0, 212, 255, 0.6)';
    ctx.font = '9px Arial';
    ctx.fillText('SCROLL: Zoom | DRAG: Pan', width / 2, height - 8);
    ctx.shadowBlur = 0;

  }, [motion, lapData, trackPoints, zoom, panOffset, fullTrackCollected, currentTrackId]);

  return (
    <div className="track-map-container">
      <canvas ref={canvasRef} className="track-map-canvas"></canvas>
      <div className="track-map-info">
        <span className="track-map-label">LIVE TRACK MAP</span>
        {fullTrackCollected && (
          <button 
            onClick={clearSavedTrack}
            style={{
              marginLeft: '10px',
              padding: '4px 8px',
              background: 'rgba(255, 107, 107, 0.8)',
              border: '1px solid #ff6b6b',
              borderRadius: '3px',
              color: '#fff',
              fontSize: '10px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
            title="Clear saved track and remap"
          >
            REMAP
          </button>
        )}
      </div>
    </div>
  );
};

export default TrackMap;
