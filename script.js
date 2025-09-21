class IntelliFenceSystem {
    constructor() {
        this.isSimulationRunning = false;
        this.simulationInterval = null;
        this.alertCount = 0;
        this.deviceCount = 12;
        this.currentValue = 15.2;
        this.voltageValue = 230.5;
        this.powerValue = 3.5;
        
        // Multi-fence system data
        this.currentFence = 'fence-a';
        this.fenceData = {
            'fence-a': {
                name: 'Fence A - Trivandrum North',
                location: 'Zone: North Kerala | Grid ID: TVM-001',
                status: 'online',
                deviceCount: 12,
                current: 15.2,
                voltage: 230.5,
                power: 3.5,
                uptime: '15h 42m',
                cpuUsage: 23,
                memoryUsage: 67,
                temperature: 42,
                alerts: {
                    critical: 0,
                    warning: 1,
                    info: 2
                }
            },
            'fence-b': {
                name: 'Fence B - Kochi Industrial',
                location: 'Zone: Central Kerala | Grid ID: EKM-002',
                status: 'online',
                deviceCount: 14,
                current: 18.7,
                voltage: 240.2,
                power: 4.8,
                uptime: '22h 15m',
                cpuUsage: 31,
                memoryUsage: 72,
                temperature: 45,
                alerts: {
                    critical: 0,
                    warning: 2,
                    info: 1
                }
            },
            'fence-c': {
                name: 'Fence C - Kozhikode Rural',
                location: 'Zone: North Kerala | Grid ID: CLT-003',
                status: 'critical',
                deviceCount: 11,
                current: 22.1,
                voltage: 225.8,
                power: 5.2,
                uptime: '8h 23m',
                cpuUsage: 45,
                memoryUsage: 81,
                temperature: 52,
                alerts: {
                    critical: 1,
                    warning: 0,
                    info: 1
                }
            },
            'fence-d': {
                name: 'Fence D - Kannur Coastal',
                location: 'Zone: North Kerala | Grid ID: KNR-004',
                status: 'online',
                deviceCount: 13,
                current: 14.8,
                voltage: 235.1,
                power: 3.9,
                uptime: '45h 12m',
                cpuUsage: 19,
                memoryUsage: 58,
                temperature: 38,
                alerts: {
                    critical: 0,
                    warning: 0,
                    info: 3
                }
            }
        };
        
        // Global alerts panel state
        this.globalAlertsPanelOpen = false;
        
        // Enhanced parameters for all metrics
        this.previousCurrent = 14.8;
        this.previousVoltage = 229.8;
        this.previousPower = 3.4;
        
        // System parameters
        this.systemUptime = { hours: 15, minutes: 42 };
        this.cpuUsage = 23;
        this.memoryUsage = 67;
        this.systemTemp = 42;
        
        // Voltage parameters
        this.voltageMin = 227.2;
        this.voltageMax = 232.1;
        this.voltageAvg = 229.7;
        this.voltageStability = 98.5;
        
        // Current parameters
        this.currentPeak = 18.7;
        this.currentLow = 12.1;
        this.currentAvg = 15.0;
        this.frequency = 50;
        
        // Power parameters
        this.powerHistory = [2.1, 2.6, 3.0, 2.8, 3.4, 3.5];
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupHardwareInteraction();
        this.setupNavigation();
        this.startRealtimeUpdates();
        this.initializeCharts();
    }

    setupEventListeners() {
        // Dashboard controls
        window.startSimulation = () => this.startSimulation();
        window.stopSimulation = () => this.stopSimulation();
        window.triggerAlert = () => this.triggerTestAlert();
        
        // Smooth scrolling
        window.scrollToSection = (sectionId) => this.scrollToSection(sectionId);
        
        // Hardware component interaction
        document.querySelectorAll('.component').forEach(component => {
            component.addEventListener('click', (e) => {
                this.showHardwareSpec(e.target.closest('.component').dataset.component);
            });
        });
    }

    setupNavigation() {
        // Mobile / responsive navigation
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');
        if (navToggle && navMenu) {
            navToggle.setAttribute('aria-label','Menu');
            navToggle.setAttribute('aria-expanded','false');
            navToggle.setAttribute('role','button');
            // Create backdrop once
            let backdrop = document.querySelector('.nav-backdrop');
            if(!backdrop){
                backdrop = document.createElement('div');
                backdrop.className = 'nav-backdrop';
                document.body.appendChild(backdrop);
            }
            const closeMenu = () => {
                navMenu.classList.remove('open');
                backdrop.classList.remove('show');
                document.body.classList.remove('menu-open');
                navToggle.setAttribute('aria-expanded','false');
            };
            const openMenu = () => {
                navMenu.classList.add('open');
                backdrop.classList.add('show');
                document.body.classList.add('menu-open');
                navToggle.setAttribute('aria-expanded','true');
            };
            navToggle.addEventListener('click', () => {
                const opening = !navMenu.classList.contains('open');
                if(opening){
                    openMenu();
                    navToggle.classList.add('is-open');
                } else {
                    closeMenu();
                    navToggle.classList.remove('is-open');
                }
            });
            backdrop.addEventListener('click', ()=>{ closeMenu(); navToggle.classList.remove('is-open'); });
            // Close on ESC
            document.addEventListener('keydown', (e)=>{ if(e.key==='Escape'){ closeMenu(); navToggle.classList.remove('is-open'); }});
            // Close after clicking a link (only hash/internal)
            navMenu.querySelectorAll('a').forEach(a=>{
                a.addEventListener('click', ()=>{ if(window.innerWidth <= 900){ closeMenu(); navToggle.classList.remove('is-open'); }});
            });
        }

        // Smooth scrolling for navigation links (offset handled via CSS scroll-margin-top)
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (!href || href === '#') return; // ignore placeholders
                const target = document.querySelector(href);
                if (!target) return;
                e.preventDefault();
                // Close mobile menu first (if open)
                if (navMenu && navMenu.classList.contains('open')) {
                    navMenu.classList.remove('open');
                    document.body.classList.remove('menu-open');
                    const navToggleBtn = document.querySelector('.nav-toggle');
                    if (navToggleBtn) navToggleBtn.classList.remove('is-open');
                    const bd = document.querySelector('.nav-backdrop');
                    if (bd) bd.classList.remove('show');
                }
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        // Active link highlighting (scroll spy)
        const sectionIds = ['home','problem-solution','features','hardware','contact'];
        const sections = sectionIds
            .map(id => document.getElementById(id))
            .filter(Boolean);
        const navLinks = new Map();
        document.querySelectorAll('.nav-menu a[href^="#"]').forEach(a => {
            const id = a.getAttribute('href').replace('#','');
            if(sectionIds.includes(id)) navLinks.set(id, a);
        });
        const setActive = (id) => {
            navLinks.forEach((link, key) => {
                if(key === id) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
        };
        // Fallback: set home active initially
        setActive('home');
        // IntersectionObserver for sections
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if(entry.isIntersecting) {
                        const id = entry.target.id;
                        if (sectionIds.includes(id)) setActive(id);
                    }
                });
            }, {
                root: null,
                threshold: 0.45, // roughly when ~45% of section is visible
            });
            sections.forEach(sec => observer.observe(sec));
        } else {
            // Legacy fallback using scroll event
            window.addEventListener('scroll', () => {
                const scrollPos = window.scrollY + 100; // account for nav height
                let currentId = 'home';
                sections.forEach(sec => {
                    if (sec.offsetTop <= scrollPos) currentId = sec.id;
                });
                setActive(currentId);
            });
        }

        // Navbar background on scroll
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.navbar');
            if (window.scrollY > 100) {
                navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            } else {
                navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            }
        });
    }

    // Multi-fence system methods
    switchFence(fenceId) {
        if (fenceId === 'overview') {
            this.showOverviewDashboard();
            return;
        }

        this.currentFence = fenceId;
        const fenceData = this.fenceData[fenceId];
        
        if (!fenceData) return;

        // Update fence selector status
        document.getElementById('selectedFenceStatus').className = `status-badge ${fenceData.status}`;
        document.getElementById('selectedFenceStatus').textContent = fenceData.status.charAt(0).toUpperCase() + fenceData.status.slice(1);
        document.getElementById('selectedFenceLocation').textContent = fenceData.location;

        // Update main dashboard metrics
        this.updateDashboardMetrics(fenceData);
        
        // Add transition effect
        const mainDashboard = document.querySelector('.main-dashboard');
        mainDashboard.style.opacity = '0.5';
        
        setTimeout(() => {
            this.loadFenceSpecificData(fenceId);
            mainDashboard.style.opacity = '1';
        }, 300);
    }

    updateDashboardMetrics(fenceData) {
        // Update fence info
        document.getElementById('currentFenceName').textContent = fenceData.name;
        document.getElementById('currentFenceLocation').textContent = fenceData.location;
        
        // Update system status
        const systemStatus = document.getElementById('systemStatus');
        systemStatus.className = `status-indicator ${fenceData.status}`;
        systemStatus.querySelector('span').textContent = fenceData.status.charAt(0).toUpperCase() + fenceData.status.slice(1);
        
        // Update device count
        document.getElementById('deviceCount').textContent = fenceData.deviceCount;
        
        // Update metrics
        document.getElementById('currentValue').textContent = fenceData.current;
        document.getElementById('voltageValue').textContent = fenceData.voltage;
        document.getElementById('powerValue').textContent = fenceData.power;
        document.getElementById('systemUptime').textContent = fenceData.uptime;
        
        // Update system parameters
        const cpuElement = document.querySelector('.param-item .param-value');
        if (cpuElement) cpuElement.textContent = fenceData.cpuUsage + '%';
        
        const memoryElement = document.querySelectorAll('.param-item .param-value')[1];
        if (memoryElement) memoryElement.textContent = fenceData.memoryUsage + '%';
        
        const tempElement = document.querySelectorAll('.param-item .param-value')[2];
        if (tempElement) tempElement.textContent = fenceData.temperature + '°C';
    }

    loadFenceSpecificData(fenceId) {
        // Simulate loading fence-specific data
        const fenceData = this.fenceData[fenceId];
        
        // Update current values for simulation
        this.currentValue = fenceData.current;
        this.voltageValue = fenceData.voltage;
        this.powerValue = fenceData.power;
        this.deviceCount = fenceData.deviceCount;
        
        // Update charts and visualizations if they exist
        this.updateCharts();
    }

    showOverviewDashboard() {
        // Show aggregated view of all fences
        const overviewData = this.calculateOverviewMetrics();
        
        document.getElementById('currentFenceName').textContent = 'Overview - All Fences';
        document.getElementById('currentFenceLocation').textContent = 'Kerala State Electricity Board - All Zones';
        
        // Update with aggregated data
        document.getElementById('deviceCount').textContent = overviewData.totalDevices;
        document.getElementById('currentValue').textContent = overviewData.avgCurrent;
        document.getElementById('voltageValue').textContent = overviewData.avgVoltage;
        document.getElementById('powerValue').textContent = overviewData.totalPower;
    }

    calculateOverviewMetrics() {
        const fences = Object.values(this.fenceData);
        
        return {
            totalDevices: fences.reduce((sum, fence) => sum + fence.deviceCount, 0),
            avgCurrent: (fences.reduce((sum, fence) => sum + fence.current, 0) / fences.length).toFixed(1),
            avgVoltage: (fences.reduce((sum, fence) => sum + fence.voltage, 0) / fences.length).toFixed(1),
            totalPower: fences.reduce((sum, fence) => sum + fence.power, 0).toFixed(1),
            onlineFences: fences.filter(fence => fence.status === 'online').length,
            totalFences: fences.length
        };
    }

    toggleGlobalAlerts() {
        const panel = document.getElementById('globalAlertsPanel');
        this.globalAlertsPanelOpen = !this.globalAlertsPanelOpen;
        
        if (this.globalAlertsPanelOpen) {
            panel.classList.add('open');
        } else {
            panel.classList.remove('open');
        }
    }

    updateGlobalAlertCounts() {
        let totalCritical = 0, totalWarning = 0, totalInfo = 0;
        
        Object.values(this.fenceData).forEach(fence => {
            totalCritical += fence.alerts.critical;
            totalWarning += fence.alerts.warning;
            totalInfo += fence.alerts.info;
        });
        
        document.getElementById('globalCriticalCount').textContent = totalCritical;
        document.getElementById('globalWarningCount').textContent = totalWarning;
        document.getElementById('globalInfoCount').textContent = totalInfo;
    }

    refreshDashboard() {
        // Refresh current fence data
        this.switchFence(this.currentFence);
        this.updateGlobalAlertCounts();
        
        // Show refresh animation
        const refreshBtn = document.querySelector('button[onclick="refreshDashboard()"] i');
        refreshBtn.style.animation = 'spin 1s linear';
        setTimeout(() => {
            refreshBtn.style.animation = '';
        }, 1000);
    }

    setupHardwareInteraction() {
        // Add click handlers for hardware components
        const components = document.querySelectorAll('.component');
        components.forEach(component => {
            component.addEventListener('mouseenter', () => {
                component.style.transform = component.style.transform.includes('translateX') 
                    ? component.style.transform + ' scale(1.1)' 
                    : 'scale(1.1)';
            });
            
            component.addEventListener('mouseleave', () => {
                component.style.transform = component.style.transform.replace(' scale(1.1)', '');
            });
        });

        // Interactive component selection for new architecture diagram
        const peripheralComponents = document.querySelectorAll('.peripheral-components .component');
        const specCards = document.querySelectorAll('.spec-card');
        
        // Set default active component (microcontroller)
        const defaultCard = document.getElementById('microcontroller');
        if (defaultCard) {
            defaultCard.classList.add('active');
        }
        
        peripheralComponents.forEach(component => {
            component.addEventListener('click', function() {
                const componentType = this.getAttribute('data-component');
                
                // Remove active class from all components and cards
                peripheralComponents.forEach(c => c.classList.remove('active'));
                specCards.forEach(card => card.classList.remove('active'));
                
                // Add active class to clicked component
                this.classList.add('active');
                
                // Show corresponding spec card
                const targetCard = document.getElementById(componentType);
                if (targetCard) {
                    targetCard.classList.add('active');
                }
            });
        });
    }

    showHardwareSpec(componentType) {
        // Hide all spec cards
        document.querySelectorAll('.spec-card').forEach(card => {
            card.classList.remove('active');
        });
        
        // Show selected spec card
        const targetCard = document.getElementById(componentType);
        if (targetCard) {
            targetCard.classList.add('active');
        }
        
        // Add visual feedback to clicked component
        document.querySelectorAll('.component').forEach(comp => {
            comp.style.borderColor = 'transparent';
        });
        
        const clickedComponent = document.querySelector(`[data-component="${componentType}"]`);
        if (clickedComponent) {
            clickedComponent.style.borderColor = '#1e40af';
            clickedComponent.style.borderWidth = '3px';
        }
    }

    startSimulation() {
        if (this.isSimulationRunning) return;
        
        this.isSimulationRunning = true;
        this.updateSystemStatus('Simulation Running', 'online');
        
        // Start wave animations
        this.startWaveAnimations();
        
        this.simulationInterval = setInterval(() => {
            this.updateAllMetrics();
            this.updateSystemParameters();
            this.generateRandomEvents();
        }, 2000);
        
        this.addAlert('Simulation started successfully', 'normal');
    }

    stopSimulation() {
        if (!this.isSimulationRunning) return;
        
        this.isSimulationRunning = false;
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
        
        // Stop wave animations
        this.stopWaveAnimations();
        
        this.updateSystemStatus('System Online', 'online');
        this.addAlert('Simulation stopped', 'normal');
    }

    startWaveAnimations() {
        // Enable wave animations
        const wavePaths = document.querySelectorAll('.wave-path, .wave-path-glow');
        wavePaths.forEach(path => {
            path.style.animationPlayState = 'running';
        });
        
        const waveLines = document.querySelectorAll('.wave-line');
        waveLines.forEach(line => {
            line.style.animationPlayState = 'running';
        });
    }

    stopWaveAnimations() {
        // Pause wave animations
        const wavePaths = document.querySelectorAll('.wave-path, .wave-path-glow');
        wavePaths.forEach(path => {
            path.style.animationPlayState = 'paused';
        });
        
        const waveLines = document.querySelectorAll('.wave-line');
        waveLines.forEach(line => {
            line.style.animationPlayState = 'paused';
        });
    }

    updateAllMetrics() {
        this.updateCurrentMetrics();
        this.updateVoltageMetrics();
        this.updatePowerMetrics();
    }

    updateCurrentMetrics() {
        // Store previous value
        this.previousCurrent = this.currentValue;
        
        // Update current value with realistic fluctuation
        const currentVariation = (Math.random() - 0.5) * 2;
        this.currentValue = Math.max(5, Math.min(25, this.currentValue + currentVariation));
        
        // Update display
        document.getElementById('currentValue').textContent = this.currentValue.toFixed(1);
        
        // Update previous value display
        const prevCurrentEl = document.getElementById('previousCurrent');
        if (prevCurrentEl) {
            prevCurrentEl.textContent = `${this.previousCurrent.toFixed(1)} A`;
        }
        
        // Update change details
        const currentChange = this.currentValue - this.previousCurrent;
        const currentChangePercent = ((currentChange / this.previousCurrent) * 100);
        const currentChangeEl = document.querySelector('.current-change-detail span');
        const currentTrendEl = document.querySelector('.current-change-detail i');
        
        if (currentChangeEl && currentTrendEl) {
            if (currentChange >= 0) {
                currentTrendEl.className = 'fas fa-arrow-up trend-up';
                currentChangeEl.textContent = `+${currentChange.toFixed(1)} A (+${currentChangePercent.toFixed(1)}%)`;
            } else {
                currentTrendEl.className = 'fas fa-arrow-down trend-down';
                currentChangeEl.textContent = `${currentChange.toFixed(1)} A (${currentChangePercent.toFixed(1)}%)`;
            }
        }
        
        // Update peak and low values occasionally
        if (Math.random() < 0.3) {
            if (this.currentValue > this.currentPeak) this.currentPeak = this.currentValue;
            if (this.currentValue < this.currentLow) this.currentLow = this.currentValue;
            
            const peakEl = document.querySelector('.current-parameters .param-item:nth-child(1) .param-value');
            const lowEl = document.querySelector('.current-parameters .param-item:nth-child(2) .param-value');
            
            if (peakEl) peakEl.textContent = `${this.currentPeak.toFixed(1)} A`;
            if (lowEl) lowEl.textContent = `${this.currentLow.toFixed(1)} A`;
        }
        
        // Update average
        this.currentAvg = (this.currentAvg * 0.9) + (this.currentValue * 0.1);
        const avgEl = document.querySelector('.current-parameters .param-item:nth-child(3) .param-value');
        if (avgEl) avgEl.textContent = `${this.currentAvg.toFixed(1)} A`;
        
        // Occasionally update frequency
        if (Math.random() < 0.1) {
            this.frequency = 50 + (Math.random() - 0.5) * 0.5;
            const freqEl = document.querySelector('.current-parameters .param-item:nth-child(4) .param-value');
            if (freqEl) freqEl.textContent = `${this.frequency.toFixed(1)} Hz`;
        }
    }

    updateVoltageMetrics() {
        // Store previous value
        this.previousVoltage = this.voltageValue;
        
        // Update voltage value
        const voltageVariation = (Math.random() - 0.5) * 5;
        this.voltageValue = Math.max(200, Math.min(250, this.voltageValue + voltageVariation));
        
        // Update display
        document.getElementById('voltageValue').textContent = this.voltageValue.toFixed(1);
        
        // Update previous value display
        const prevVoltageEl = document.getElementById('previousVoltage');
        if (prevVoltageEl) {
            prevVoltageEl.textContent = `${this.previousVoltage.toFixed(1)} V`;
        }
        
        // Update change details
        const voltageChange = this.voltageValue - this.previousVoltage;
        const voltageChangePercent = ((voltageChange / this.previousVoltage) * 100);
        const voltageChangeEl = document.querySelector('.voltage-change-detail span');
        const voltageTrendEl = document.querySelector('.voltage-change-detail i');
        
        if (voltageChangeEl && voltageTrendEl) {
            if (voltageChange >= 0) {
                voltageTrendEl.className = 'fas fa-arrow-up trend-up';
                voltageChangeEl.textContent = `+${voltageChange.toFixed(1)} V (+${voltageChangePercent.toFixed(1)}%)`;
            } else {
                voltageTrendEl.className = 'fas fa-arrow-down trend-down';
                voltageChangeEl.textContent = `${voltageChange.toFixed(1)} V (${voltageChangePercent.toFixed(1)}%)`;
            }
        }
        
        // Update min/max values occasionally
        if (Math.random() < 0.2) {
            if (this.voltageValue > this.voltageMax) this.voltageMax = this.voltageValue;
            if (this.voltageValue < this.voltageMin) this.voltageMin = this.voltageValue;
            
            const minEl = document.querySelector('.voltage-parameters .param-item:nth-child(1) .param-value');
            const maxEl = document.querySelector('.voltage-parameters .param-item:nth-child(2) .param-value');
            
            if (minEl) minEl.textContent = `${this.voltageMin.toFixed(1)} V`;
            if (maxEl) maxEl.textContent = `${this.voltageMax.toFixed(1)} V`;
        }
        
        // Update average and stability
        this.voltageAvg = (this.voltageAvg * 0.95) + (this.voltageValue * 0.05);
        this.voltageStability = Math.max(95, Math.min(100, this.voltageStability + (Math.random() - 0.5) * 0.5));
        
        const avgEl = document.querySelector('.voltage-parameters .param-item:nth-child(3) .param-value');
        const stabilityEl = document.querySelector('.voltage-parameters .param-item:nth-child(4) .param-value');
        
        if (avgEl) avgEl.textContent = `${this.voltageAvg.toFixed(1)} V`;
        if (stabilityEl) stabilityEl.textContent = `${this.voltageStability.toFixed(1)}%`;
        
        // Update voltage gauge
        const gaugePointer = document.querySelector('.gauge-pointer');
        const gaugeFill = document.querySelector('.gauge-fill');
        if (gaugePointer && gaugeFill) {
            const percentage = ((this.voltageValue - 200) / 40) * 100;
            gaugePointer.style.left = `${Math.max(0, Math.min(100, percentage))}%`;
            gaugeFill.style.width = `${Math.max(0, Math.min(100, percentage))}%`;
        }
        
        // Update status indicator
        const statusIndicator = document.querySelector('.status-indicator');
        if (statusIndicator) {
            if (this.voltageValue >= 220 && this.voltageValue <= 240) {
                statusIndicator.textContent = 'OPTIMAL';
                statusIndicator.className = 'status-indicator status-optimal';
            } else if (this.voltageValue >= 210 && this.voltageValue <= 250) {
                statusIndicator.textContent = 'WARNING';
                statusIndicator.className = 'status-indicator status-warning';
            } else {
                statusIndicator.textContent = 'CRITICAL';
                statusIndicator.className = 'status-indicator status-critical';
            }
        }
        
        // Update voltage bar
        const voltagePercentage = ((this.voltageValue - 200) / 50) * 100;
        const voltageFill = document.getElementById('voltageFill');
        if (voltageFill) {
            voltageFill.style.width = `${Math.max(0, Math.min(100, voltagePercentage))}%`;
        }
    }

    updatePowerMetrics() {
        // Store previous value
        this.previousPower = this.powerValue;
        
        // Update power value
        const powerVariation = (Math.random() - 0.5) * 0.5;
        this.powerValue = Math.max(0, this.powerValue + powerVariation);
        
        // Update display
        document.getElementById('powerValue').textContent = this.powerValue.toFixed(1);
        
        // Update previous value display
        const prevPowerEl = document.getElementById('previousPower');
        if (prevPowerEl) {
            prevPowerEl.textContent = `${this.previousPower.toFixed(1)} kW`;
        }
        
        // Update change details
        const powerChange = this.powerValue - this.previousPower;
        const powerChangePercent = ((powerChange / this.previousPower) * 100);
        const powerChangeEl = document.querySelector('.power-change-detail span');
        const powerTrendEl = document.querySelector('.power-change-detail i');
        
        if (powerChangeEl && powerTrendEl) {
            if (powerChange >= 0) {
                powerTrendEl.className = 'fas fa-arrow-up trend-up';
                powerChangeEl.textContent = `+${powerChange.toFixed(1)} kW (+${powerChangePercent.toFixed(1)}%)`;
            } else {
                powerTrendEl.className = 'fas fa-arrow-down trend-down';
                powerChangeEl.textContent = `${powerChange.toFixed(1)} kW (${powerChangePercent.toFixed(1)}%)`;
            }
        }
        
        // Update power history for graph
        this.powerHistory.shift();
        this.powerHistory.push(this.powerValue);
        
        // Update graph bars
        const bars = document.querySelectorAll('.bar');
        bars.forEach((bar, index) => {
            if (this.powerHistory[index] !== undefined) {
                const height = (this.powerHistory[index] / Math.max(...this.powerHistory)) * 100;
                bar.style.height = `${height}%`;
                bar.setAttribute('data-value', this.powerHistory[index].toFixed(1));
                
                // Highlight the current (last) bar
                if (index === bars.length - 1) {
                    bar.classList.add('active');
                } else {
                    bar.classList.remove('active');
                }
            }
        });
        
        // Update chart
        this.updateChart();
    }

    updateSystemParameters() {
        // Update system uptime
        this.systemUptime.minutes += Math.floor(Math.random() * 3);
        if (this.systemUptime.minutes >= 60) {
            this.systemUptime.hours++;
            this.systemUptime.minutes = 0;
        }
        
        const uptimeEl = document.getElementById('systemUptime');
        if (uptimeEl) {
            uptimeEl.textContent = `${this.systemUptime.hours}h ${this.systemUptime.minutes}m`;
        }
        
        // Update CPU usage
        this.cpuUsage += (Math.random() - 0.5) * 10;
        this.cpuUsage = Math.max(5, Math.min(95, this.cpuUsage));
        
        const cpuEl = document.querySelector('.system-parameters .param-item:nth-child(1) .param-value');
        if (cpuEl) cpuEl.textContent = `${this.cpuUsage.toFixed(0)}%`;
        
        // Update memory usage
        this.memoryUsage += (Math.random() - 0.5) * 5;
        this.memoryUsage = Math.max(20, Math.min(90, this.memoryUsage));
        
        const memoryEl = document.querySelector('.system-parameters .param-item:nth-child(2) .param-value');
        if (memoryEl) memoryEl.textContent = `${this.memoryUsage.toFixed(0)}%`;
        
        // Update temperature
        this.systemTemp += (Math.random() - 0.5) * 3;
        this.systemTemp = Math.max(25, Math.min(70, this.systemTemp));
        
        const tempEl = document.querySelector('.system-parameters .param-item:nth-child(3) .param-value');
        if (tempEl) tempEl.textContent = `${this.systemTemp.toFixed(0)}°C`;
        
        // Update health status based on parameters
        let healthStatus = 'Excellent';
        let healthClass = 'health-excellent';
        
        if (this.cpuUsage > 80 || this.memoryUsage > 85 || this.systemTemp > 60) {
            healthStatus = 'Warning';
            healthClass = 'health-warning';
        }
        if (this.cpuUsage > 90 || this.memoryUsage > 95 || this.systemTemp > 65) {
            healthStatus = 'Critical';
            healthClass = 'health-critical';
        }
        
        const healthEl = document.querySelector('.system-parameters .param-item:nth-child(4) .param-value');
        if (healthEl) {
            healthEl.textContent = healthStatus;
            healthEl.className = `param-value ${healthClass}`;
        }
        
        // Update matrix cells based on system health
        const matrixCells = document.querySelectorAll('.matrix-cell');
        matrixCells.forEach((cell, index) => {
            const randomFactor = Math.random();
            if (healthStatus === 'Critical' && randomFactor < 0.3) {
                cell.className = 'matrix-cell warning';
            } else if (healthStatus === 'Warning' && randomFactor < 0.1) {
                cell.className = 'matrix-cell warning';
            } else {
                cell.className = 'matrix-cell active';
            }
        });
    }

    generateRandomEvents() {
        const eventChance = Math.random();
        
        if (eventChance < 0.1) {
            // Critical alert (10% chance)
            this.addAlert('Illegal electrification detected on Power Line PL-403', 'critical');
            this.updateMapPoint('critical');
        } else if (eventChance < 0.25) {
            // Warning alert (15% chance)
            this.addAlert('Grid anomaly detected - unauthorized tap suspected', 'warning');
            this.updateMapPoint('warning');
        } else if (eventChance < 0.4) {
            // Normal events (15% chance)
            const normalEvents = [
                'Power line monitoring system online',
                'Smart circuit breakers calibrated',
                'Grid status verification completed',
                'Infrastructure monitoring active'
            ];
            const randomEvent = normalEvents[Math.floor(Math.random() * normalEvents.length)];
            this.addAlert(randomEvent, 'normal');
        }
    }

    triggerTestAlert() {
        this.addAlert('TEST ALERT: Illegal electrification detected on Power Line PL-403 - Auto disconnect activated', 'critical');
        this.updateMapPoint('critical');
        
        // Flash the system status
        const statusElement = document.getElementById('systemStatus');
        const originalClass = statusElement.className;
        statusElement.className = 'status-indicator offline';
        statusElement.innerHTML = '<i class="fas fa-circle"></i><span>Grid Protection Active</span>';
        
        setTimeout(() => {
            statusElement.className = originalClass;
            statusElement.innerHTML = '<i class="fas fa-circle"></i><span>Online</span>';
        }, 3000);
    }

    addAlert(message, type) {
        const alertList = document.getElementById('alertList');
        const alertItem = document.createElement('div');
        alertItem.className = `alert-item ${type}`;
        
        let icon;
        switch (type) {
            case 'critical':
                icon = 'fas fa-exclamation-triangle';
                break;
            case 'warning':
                icon = 'fas fa-exclamation-circle';
                break;
            default:
                icon = 'fas fa-info-circle';
        }
        
        alertItem.innerHTML = `
            <i class="${icon}"></i>
            <span>${message}</span>
            <small>Just now</small>
        `;
        
        // Add to top of list
        alertList.insertBefore(alertItem, alertList.firstChild);
        
        // Remove oldest alerts if more than 5
        const alerts = alertList.querySelectorAll('.alert-item');
        if (alerts.length > 5) {
            alertList.removeChild(alerts[alerts.length - 1]);
        }
        
        // Update alert timestamps
        this.updateAlertTimestamps();
    }

    updateAlertTimestamps() {
        const alerts = document.querySelectorAll('.alert-item small');
        alerts.forEach((timestamp, index) => {
            if (index === 0) {
                timestamp.textContent = 'Just now';
            } else {
                timestamp.textContent = `${index + 1} minute${index > 0 ? 's' : ''} ago`;
            }
        });
    }

    updateMapPoint(status) {
        const mapPoints = document.querySelectorAll('.map-point');
        const randomPoint = mapPoints[Math.floor(Math.random() * mapPoints.length)];
        
        // Remove existing status classes
        randomPoint.classList.remove('active', 'warning', 'critical');
        randomPoint.classList.add(status);
        
        // Reset to active after 5 seconds for non-critical alerts
        if (status !== 'critical') {
            setTimeout(() => {
                randomPoint.classList.remove(status);
                randomPoint.classList.add('active');
            }, 5000);
        }
    }

    updateSystemStatus(status, type) {
        const statusElement = document.getElementById('systemStatus');
        statusElement.className = `status-indicator ${type}`;
        statusElement.innerHTML = `<i class="fas fa-circle"></i><span>${status}</span>`;
    }

    startRealtimeUpdates() {
        // Update timestamps every minute
        setInterval(() => {
            this.updateAlertTimestamps();
        }, 60000);
        
        // Subtle metric fluctuations even when simulation is off
        setInterval(() => {
            if (!this.isSimulationRunning) {
                const currentEl = document.getElementById('currentValue');
                const current = parseFloat(currentEl.textContent);
                const newCurrent = current + (Math.random() - 0.5) * 0.1;
                currentEl.textContent = Math.max(0, newCurrent).toFixed(1);
            }
        }, 5000);
    }

    initializeCharts() {
        const canvas = document.getElementById('currentChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        this.chartData = [];
        
        // Initialize with some sample data
        for (let i = 0; i < 20; i++) {
            this.chartData.push(15 + Math.random() * 3);
        }
        
        this.drawChart(ctx, canvas);
    }

    updateChart() {
        const canvas = document.getElementById('currentChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Add new data point
        this.chartData.push(this.currentValue);
        
        // Keep only last 20 points
        if (this.chartData.length > 20) {
            this.chartData.shift();
        }
        
        this.drawChart(ctx, canvas);
    }

    drawChart(ctx, canvas) {
        const width = canvas.width;
        const height = canvas.height;
        const padding = 10;
        
        // Clear canvas
        ctx.clearRect(0, 0, width, height);
        
        // Set styles
        ctx.strokeStyle = '#1e40af';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // Draw background
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, width, height);
        
        // Draw grid
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        for (let i = 1; i < 4; i++) {
            const y = (height / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }
        
        // Draw chart line
        if (this.chartData.length > 1) {
            ctx.strokeStyle = '#1e40af';
            ctx.lineWidth = 2;
            ctx.beginPath();
            
            const maxVal = Math.max(...this.chartData);
            const minVal = Math.min(...this.chartData);
            const range = maxVal - minVal || 1;
            
            this.chartData.forEach((value, index) => {
                const x = padding + (index / (this.chartData.length - 1)) * (width - 2 * padding);
                const y = height - padding - ((value - minVal) / range) * (height - 2 * padding);
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
            
            // Draw points
            ctx.fillStyle = '#1e40af';
            this.chartData.forEach((value, index) => {
                const x = padding + (index / (this.chartData.length - 1)) * (width - 2 * padding);
                const y = height - padding - ((value - minVal) / range) * (height - 2 * padding);
                
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, 2 * Math.PI);
                ctx.fill();
            });
        }
    }

    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }
}

// Initialize the main system
document.addEventListener('DOMContentLoaded', () => {
    console.log('🛡️ IntelliFence System Initializing...');
    
    // Initialize the main system
    const intelliFence = new IntelliFenceSystem();
    
    // Make it globally accessible for other components
    window.intelliFenceSystem = intelliFence;
    
    // Global functions for HTML event handlers
    window.switchFence = function(fenceId) {
        intelliFence.switchFence(fenceId);
        
        // Update real-time streaming for new fence
        if (window.realTimeStreamer) {
            window.realTimeStreamer.switchFenceData(fenceId);
        }
    };
    
    window.toggleGlobalAlerts = function() {
        intelliFence.toggleGlobalAlerts();
    };
    
    window.refreshDashboard = function() {
        intelliFence.refreshDashboard();
    };
    
    window.switchToFence = function(fenceId) {
        // Switch to fence and update dropdown
        document.getElementById('fenceSelector').value = fenceId;
        intelliFence.switchFence(fenceId);
        
        // Close alerts panel if open
        if (intelliFence.globalAlertsPanelOpen) {
            intelliFence.toggleGlobalAlerts();
        }
        
        // Scroll to dashboard
        document.getElementById('dashboard').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };
    
    // Initialize global alert counts
    intelliFence.updateGlobalAlertCounts();
    
    console.log('✅ IntelliFence System Online');
});

// Supabase Authentication System
class SupabaseAuth {
    constructor() {
        // Initialize Supabase client
        const SUPABASE_URL = 'https://nutbqoteswlzjexicbfj.supabase.co';
        const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im51dGJxb3Rlc3dsempleGljYmZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg0MzA0NzgsImV4cCI6MjA3NDAwNjQ3OH0.CH6TppiKMBjm6ihg5MdAzffhZZ7Cc1uAogJE_LHSXF4';
        
        this.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        this.currentUser = null;
        // Track whether a session already existed at page load to suppress duplicate sign-in alert
        this.hadSessionFromLoad = false;
        
        this.init();
    }
    
    async init() {
        // Check if user is already logged in
        const { data: { session } } = await this.supabase.auth.getSession();
        if (session) {
            this.currentUser = session.user;
            this.updateUIForLoggedInUser();
            this.hadSessionFromLoad = true; // existing session present at load
            // If user visits login/signup page while authenticated, redirect to home
            if (this.isAuthPage()) {
                window.location.href = 'index.html';
                return;
            }
        }
        
        // Listen for auth state changes
        this.supabase.auth.onAuthStateChange((event, session) => {
            // INITIAL_SESSION fired on load in v2: just sync UI, no alert
            if (event === 'INITIAL_SESSION') {
                if (session && session.user) {
                    this.currentUser = session.user;
                    this.updateUIForLoggedInUser();
                }
                return; // never alert here
            }

            if (event === 'SIGNED_IN') {
                this.currentUser = session.user;
                this.updateUIForLoggedInUser();
                // Only show success alert if this wasn't an existing session carried over from page refresh
                if (!this.hadSessionFromLoad) {
                    this.showAlert('Successfully signed in!', 'success');
                }
                // After first explicit sign-in, mark session as established
                this.hadSessionFromLoad = true;
                if (this.isAuthPage()) {
                    window.location.href = 'index.html';
                }
            } else if (event === 'SIGNED_OUT') {
                this.currentUser = null;
                this.updateUIForLoggedOutUser();
                this.showAlert('Successfully signed out!', 'success');
                // Reset so future sign-in after logout shows alert
                this.hadSessionFromLoad = false;
            }
        });
        
        this.setupEventListeners();
        console.log('🔐 Supabase Auth initialized');
    }

    // Username support removed: only direct email usage retained
    
    setupEventListeners() {
        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        // Signup form
        const signupForm = document.getElementById('signup-form');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }
    }
    
    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');
        
        if (!email || !password) {
            this.showAlert('Please fill in all fields', 'error');
            return;
        }
        
        this.showLoadingState(e.target);
        
        try {
            const { data, error } = await this.supabase.auth.signInWithPassword({
                email: email,
                password: password
            });
            
            if (error) {
                throw error;
            }
            
        } catch (error) {
            console.error('Login error:', error);
            this.showAlert(error.message || 'Login failed. Please check your credentials.', 'error');
        } finally {
            this.hideLoadingState(e.target);
        }
    }
    
    async handleSignup(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const name = formData.get('name');
        const email = formData.get('email');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        const organization = formData.get('organization');
        
        // Validation
        if (!name || !email || !password || !confirmPassword) {
            this.showAlert('Please fill in all required fields', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showAlert('Passwords do not match', 'error');
            return;
        }
        
        if (password.length < 6) {
            this.showAlert('Password must be at least 6 characters long', 'error');
            return;
        }
        
        this.showLoadingState(e.target);
        
        try {
            const { data, error } = await this.supabase.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: name,
                        organization: organization
                    }
                }
            });
            
            if (error) {
                throw error;
            }

            // Create user profile (username removed)
            if (data.user) {
                try {
                    const { error: profileError } = await this.supabase
                        .from('user_profiles')
                        .insert({
                            user_id: data.user.id,
                            email: email,
                            name: name,
                            organization: organization
                        });

                    if (profileError) {
                        console.error('Profile creation error:', profileError);
                    }
                } catch (profileError) {
                    console.error('Profile creation failed:', profileError);
                }
            }
            
            this.showAlert('Account created successfully! Please check your email to verify your account.', 'success');
            
        } catch (error) {
            console.error('Signup error:', error);
            this.showAlert(error.message || 'Signup failed. Please try again.', 'error');
        } finally {
            this.hideLoadingState(e.target);
        }
    }
    
    async logout() {
        try {
            const { error } = await this.supabase.auth.signOut();
            if (error) {
                throw error;
            }
            // After logout, send user to login page if it exists
            if (!this.isAuthPage()) {
                window.location.href = 'login.html';
            }
        } catch (error) {
            console.error('Logout error:', error);
            this.showAlert('Error during logout', 'error');
        }
    }
    
    async updateUIForLoggedInUser() {
        // Get user profile to get name for avatar
        let displayName = this.currentUser.email;
        let avatarText = this.currentUser.email.charAt(0).toUpperCase();
        
        try {
            const { data: profile } = await this.supabase
                .from('user_profiles')
                .select('name')
                .eq('user_id', this.currentUser.id)
                .single();
            
            if (profile && profile.name) {
                displayName = profile.name;
                avatarText = profile.name.charAt(0).toUpperCase();
            }
        } catch (error) {
            console.log('Could not fetch user profile, using email');
        }

        // Update navigation to show circular avatar trigger (retain PS button)
        const loginButton = document.querySelector('.login-button');
        if (loginButton && this.currentUser) {
            loginButton.textContent = avatarText;
            loginButton.classList.remove('login-button');
            loginButton.classList.add('user-avatar');
            loginButton.setAttribute('aria-label','User menu');
            loginButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.showUserMenu(displayName);
            }, { once: false });
        }
        
        // Hide login/signup modals if open
    }
    
    updateUIForLoggedOutUser() {
        // Reset navigation
        const userAvatar = document.querySelector('.user-avatar');
        if (userAvatar) {
            userAvatar.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
            userAvatar.className = 'login-button';
            userAvatar.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.location.href = 'login.html';
            };
        } else {
            // Fallback if no user avatar found
            const loginButton = document.querySelector('.login-button');
            if (loginButton) {
                loginButton.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
                loginButton.className = 'login-button';
                loginButton.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.location.href = 'login.html';
                };
            }
        }
    }
    
    showUserMenu(displayName = null) {
        // Create a simple dropdown menu for logged-in users
        const existingMenu = document.getElementById('user-menu');
        if (existingMenu) {
            existingMenu.remove();
        }
        
        const menu = document.createElement('div');
        menu.id = 'user-menu';
        menu.style.cssText = `
            position: fixed;
            top: 65px;
            right: 20px;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
            padding: 1rem;
            z-index: 1000;
            min-width: 220px;
            animation: slideDown 0.2s ease-out;
        `;
        
        menu.innerHTML = `
            <div style="margin-bottom: 0.8rem; font-weight: 600; color: #374151; font-size: 0.9rem; padding-bottom: 0.5rem; border-bottom: 1px solid #f3f4f6;">
                ${displayName || this.currentUser.email}
            </div>
            <button onclick="window.supabaseAuth.logout()" style="
                width: 100%;
                padding: 0.6rem;
                background: #ef4444;
                color: white;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-size: 0.85rem;
                font-weight: 500;
                transition: all 0.2s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.5rem;
            " onmouseover="this.style.background='#dc2626'" onmouseout="this.style.background='#ef4444'">
                <i class="fas fa-sign-out-alt"></i> Sign Out
            </button>
        `;

        // Add keyframe animation
        if (!document.getElementById('user-menu-styles')) {
            const styles = document.createElement('style');
            styles.id = 'user-menu-styles';
            styles.textContent = `
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `;
            document.head.appendChild(styles);
        }
        
        document.body.appendChild(menu);
        
        // Close menu when clicking outside
        setTimeout(() => {
            document.addEventListener('click', function closeMenu(e) {
                if (!menu.contains(e.target)) {
                    menu.remove();
                    document.removeEventListener('click', closeMenu);
                }
            });
        }, 100);
    }
    
    // Utility to detect if current page is an auth page
    isAuthPage() {
        const path = window.location.pathname.toLowerCase();
        return path.endsWith('login.html') || path.endsWith('signup.html');
    }

    showLoadingState(form) {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        }
    }
    
    hideLoadingState(form) {
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
            submitBtn.disabled = false;
            // Reset to original text based on form type
            if (form.id === 'login-form') {
                submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
            } else if (form.id === 'signup-form') {
                submitBtn.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
            }
        }
    }
    
    showAlert(message, type = 'info') {
        // Remove existing alert
        const existingAlert = document.getElementById('auth-alert');
        if (existingAlert) {
            existingAlert.remove();
        }

        // Create alert element
        const alert = document.createElement('div');
        alert.id = 'auth-alert';
        alert.className = `alert alert-${type}`;
        
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };

        alert.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            font-weight: 500;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            max-width: 400px;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;

        alert.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'times' : 'info'}-circle"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(alert);

        // Show alert
        setTimeout(() => {
            alert.style.transform = 'translateX(0)';
        }, 100);

        // Auto-hide after 5 seconds
        setTimeout(() => {
            alert.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (alert.parentNode) {
                    alert.parentNode.removeChild(alert);
                }
            }, 300);
        }, 5000);
    }
}

// Popup handling for Problem Statement & Hardware Details
function showProblemStatementPopup() {
    const el = document.getElementById('problem-statement-popup');
    if (el) {
        el.style.display = 'flex';
        requestAnimationFrame(() => {
            el.classList.add('open');
        });
    }
}

function closeProblemStatementPopup() {
    const el = document.getElementById('problem-statement-popup');
    if (el) {
        el.classList.remove('open');
        setTimeout(()=>{ el.style.display = 'none'; }, 150);
    }
}

function showHardwareDetailsPopup() {
    const el = document.getElementById('hardware-details-popup');
    if (el) {
        el.style.display = 'flex';
        requestAnimationFrame(() => {
            el.classList.add('open');
        });
    }
}

function closeHardwareDetailsPopup() {
    const el = document.getElementById('hardware-details-popup');
    if (el) {
        el.classList.remove('open');
        setTimeout(()=>{ el.style.display = 'none'; }, 150);
    }
}

// Provide missing function referenced in popup footer
function learnMoreProblemStatement(){
    const sec = document.getElementById('problem-solution');
    if(sec){ sec.scrollIntoView({behavior:'smooth'}); }
    closeProblemStatementPopup();
}

// Close when clicking outside popup content
document.addEventListener('click', (e) => {
    if (e.target.classList && e.target.classList.contains('popup-overlay')) {
        if (e.target.id === 'problem-statement-popup') closeProblemStatementPopup();
        if (e.target.id === 'hardware-details-popup') closeHardwareDetailsPopup();
    }
});

// Initialize Supabase Auth when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait for Supabase to be available
    if (window.supabase) {
        window.supabaseAuth = new SupabaseAuth();
    } else {
        console.error('Supabase library not loaded');
    }
});