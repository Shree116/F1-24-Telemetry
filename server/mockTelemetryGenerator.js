// Mock F1 Telemetry Data Generator
// Simulates realistic F1 24 telemetry data for testing

class MockTelemetryGenerator {
  constructor() {
    this.sessionStartTime = Date.now();
    this.lapStartTime = Date.now();
    this.currentLap = 1;
    this.lapDistance = 0;
    this.totalDistance = 0;
    this.maxLapDistance = 7000; // Approximate lap distance in meters
    
    // Player car state
    this.playerCar = {
      speed: 0,
      gear: 0,
      engineRPM: 1000,
      maxRPM: 15000,
      throttle: 0,
      brake: 0,
      engineTemp: 85,
      tyreTemps: [70, 70, 70, 70],
      tyrePressure: [27.5, 27.5, 27.5, 27.5],
      tyreWear: [0, 0, 0, 0],
      fuelRemaining: 120,
      ersStoreEnergy: 0,
      drsEnabled: false,
      drsAllowed: false,
      drsActivationDistance: 999,
      currentLapTime: 0,
      lastLapTime: 0,
      bestLapTime: 999999,
      position: 1,
      lapNum: 1
    };

    // Other cars state
    this.otherCars = this.generateOtherCars();
  }

  generateOtherCars() {
    const cars = [];
    for (let i = 0; i < 19; i++) {
      cars.push({
        position: i + 2,
        carIndex: i + 1,
        speed: Math.random() * 250 + 100,
        lapDistance: Math.random() * this.maxLapDistance,
        lapNum: Math.random() > 0.7 ? this.currentLap + 1 : this.currentLap,
        lapTime: 93000 + Math.random() * 5000 + i * 200
      });
    }
    return cars;
  }

  update() {
    const now = Date.now();
    const sessionElapsed = now - this.sessionStartTime;
    const lapElapsed = now - this.lapStartTime;

    // Simulate realistic lap behavior
    const lapProgress = (lapElapsed % 95000) / 95000; // ~95 second lap

    // Speed profile (accelerate, cruise, brake pattern)
    let baseSpeed = 150;
    if (lapProgress < 0.1) {
      // Acceleration after corner
      baseSpeed = 100 + lapProgress * 500;
    } else if (lapProgress < 0.3) {
      // High speed section
      baseSpeed = 250;
    } else if (lapProgress < 0.35) {
      // Braking into corner
      baseSpeed = 250 - (lapProgress - 0.3) * 1000;
    } else if (lapProgress < 0.45) {
      // Corner
      baseSpeed = 150 + Math.sin(lapProgress * 20) * 20;
    } else if (lapProgress < 0.65) {
      // Acceleration section
      baseSpeed = 180 + lapProgress * 300;
    } else if (lapProgress < 0.75) {
      // High speed
      baseSpeed = 280;
    } else if (lapProgress < 0.82) {
      // Braking
      baseSpeed = 280 - (lapProgress - 0.75) * 1000;
    } else {
      // Final corner and acceleration
      baseSpeed = 140 + lapProgress * 200;
    }

    // Add some realism with noise
    this.playerCar.speed = Math.max(0, Math.round(baseSpeed + (Math.random() - 0.5) * 10));

    // RPM based on speed and gear
    this.updateGearAndRPM();

    // Throttle and brake inputs
    this.playerCar.throttle = Math.max(0, Math.min(1, (baseSpeed / 280) * 0.8 + Math.random() * 0.2));
    this.playerCar.brake = lapProgress < 0.35 && lapProgress > 0.3 ? 0.5 : 
                          lapProgress < 0.82 && lapProgress > 0.75 ? 0.6 : 0;

    // Engine temperature
    this.playerCar.engineTemp = 85 + this.playerCar.throttle * 20 + Math.random() * 5;

    // Tire temperatures increase with speed
    const baseTemp = 70 + (this.playerCar.speed / 300) * 50;
    this.playerCar.tyreTemps = [
      baseTemp + Math.random() * 10,
      baseTemp + Math.random() * 10,
      baseTemp + Math.random() * 10,
      baseTemp + Math.random() * 10
    ];

    // Tire wear increases over distance
    const wearRate = 0.00001;
    this.playerCar.tyreWear = this.playerCar.tyreWear.map(w => 
      Math.min(100, w + wearRate * this.playerCar.speed)
    );

    // Fuel consumption
    this.playerCar.fuelRemaining = Math.max(0, 120 - (sessionElapsed / 1000) * 0.3 - this.playerCar.throttle * 0.1);

    // ERS management
    if (this.playerCar.throttle > 0.8) {
      this.playerCar.ersStoreEnergy = Math.max(0, this.playerCar.ersStoreEnergy - 50000);
    } else {
      this.playerCar.ersStoreEnergy = Math.min(4000000, this.playerCar.ersStoreEnergy + 150000);
    }

    // DRS logic
    this.playerCar.drsAllowed = lapProgress > 0.6 && lapProgress < 0.9;
    this.playerCar.drsActivationDistance = this.playerCar.drsAllowed ? 
      Math.max(0, 500 - lapProgress * 1000) : 999;
    this.playerCar.drsEnabled = this.playerCar.drsAllowed && lapProgress > 0.65;

    // Lap distance and lap time
    this.lapDistance = (lapProgress * this.maxLapDistance);
    this.playerCar.currentLapTime = lapElapsed;

    // Check if lap completed
    if (lapElapsed > 95000) {
      const lapTime = lapElapsed;
      if (lapTime < this.playerCar.bestLapTime) {
        this.playerCar.bestLapTime = lapTime;
      }
      this.playerCar.lastLapTime = lapTime;
      
      this.currentLap++;
      this.playerCar.lapNum = this.currentLap;
      this.lapStartTime = now;
    }

    // Update other cars
    this.otherCars = this.otherCars.map((car, idx) => ({
      ...car,
      speed: Math.max(80, car.speed + (Math.random() - 0.5) * 30),
      lapDistance: (car.lapDistance + 0.5) % this.maxLapDistance,
      position: idx + 2
    }));

    return this.getData();
  }

  updateGearAndRPM() {
    // Determine gear based on speed
    if (this.playerCar.speed < 50) this.playerCar.gear = 1;
    else if (this.playerCar.speed < 80) this.playerCar.gear = 2;
    else if (this.playerCar.speed < 120) this.playerCar.gear = 3;
    else if (this.playerCar.speed < 160) this.playerCar.gear = 4;
    else if (this.playerCar.speed < 200) this.playerCar.gear = 5;
    else if (this.playerCar.speed < 240) this.playerCar.gear = 6;
    else this.playerCar.gear = 7;

    // RPM increases with throttle
    const baseRPM = this.playerCar.gear * 1500 + this.playerCar.speed * 20;
    this.playerCar.engineRPM = Math.round(
      baseRPM + this.playerCar.throttle * 3000 + (Math.random() - 0.5) * 500
    );
  }

  getData() {
    const now = Date.now();

    return {
      carTelemetry: {
        m_carTelemetryData: [
          {
            m_speed: this.playerCar.speed,
            m_gear: this.playerCar.gear,
            m_engineTemperature: Math.round(this.playerCar.engineTemp),
            m_tyresSurfaceTemperature: this.playerCar.tyreTemps.map(t => Math.round(t)),
            m_tyresPressure: this.playerCar.tyrePressure,
            m_throttle: this.playerCar.throttle,
            m_brake: this.playerCar.brake,
            m_engineRPM: this.playerCar.engineRPM
          },
          ...Array(19).fill(null).map((_, i) => ({
            m_speed: this.otherCars[i]?.speed || 150,
            m_gear: Math.floor(Math.random() * 7) + 1,
            m_engineTemperature: 85 + Math.random() * 20,
            m_tyresSurfaceTemperature: [70 + Math.random() * 40, 70 + Math.random() * 40, 70 + Math.random() * 40, 70 + Math.random() * 40],
            m_tyresPressure: [27.5, 27.5, 27.5, 27.5],
            m_throttle: Math.random() * 0.8,
            m_brake: Math.random() * 0.3,
            m_engineRPM: 5000 + Math.random() * 8000
          }))
        ],
        m_suggestedGear: this.playerCar.gear + (Math.random() > 0.7 ? 1 : 0)
      },
      carStatus: {
        m_carStatusData: [
          {
            m_drsAllowed: this.playerCar.drsAllowed ? 1 : 0,
            m_drsActivationDistance: this.playerCar.drsActivationDistance,
            m_fuelMix: 0,
            m_maxRPM: this.playerCar.maxRPM,
            m_fuelInTank: this.playerCar.fuelRemaining,
            m_ersStoreEnergy: this.playerCar.ersStoreEnergy,
            m_ersDeployMode: this.playerCar.ersStoreEnergy > 500000 ? 2 : 0,
            m_tyresWear: this.playerCar.tyreWear
          },
          ...Array(19).fill(null).map(() => ({
            m_drsAllowed: Math.random() > 0.5 ? 1 : 0,
            m_drsActivationDistance: 999,
            m_fuelMix: 0,
            m_maxRPM: 15000,
            m_fuelInTank: Math.random() * 100,
            m_ersStoreEnergy: Math.random() * 4000000,
            m_ersDeployMode: 0,
            m_tyresWear: [Math.random() * 50, Math.random() * 50, Math.random() * 50, Math.random() * 50]
          }))
        ]
      },
      lapData: {
        m_lapData: [
          {
            m_currentLapNum: this.playerCar.lapNum,
            m_carPosition: this.playerCar.position,
            m_currentLapTimeInMS: Math.round(this.playerCar.currentLapTime),
            m_lastLapTimeInMS: Math.round(this.playerCar.lastLapTime),
            m_bestLapTimeInMS: Math.round(this.playerCar.bestLapTime)
          },
          ...Array(19).fill(null).map((_, i) => ({
            m_currentLapNum: this.otherCars[i]?.lapNum || 1,
            m_carPosition: i + 2,
            m_currentLapTimeInMS: Math.round(Math.random() * 95000),
            m_lastLapTimeInMS: Math.round(92000 + Math.random() * 5000),
            m_bestLapTimeInMS: Math.round(91000 + Math.random() * 3000)
          }))
        ]
      },
      session: {
        m_header: {
          m_playerCarIndex: 0,
          m_sessionType: 10
        }
      },
      participants: {
        m_participants: Array(20).fill(null).map((_, i) => ({
          m_carIndex: i,
          m_raceNumber: 1 + i,
          m_driverId: i
        }))
      },
      carDamage: {
        m_carDamageData: Array(20).fill(null).map(() => ({
          m_tyreWear: [0, 0, 0, 0]
        }))
      }
    };
  }
}

export { MockTelemetryGenerator };
