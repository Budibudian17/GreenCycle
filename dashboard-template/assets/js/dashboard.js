/* 
========================================================================
   BOOTSTRAP 5 ADMIN TEMPLATE - SPARK ADMIN
   DASHBOARD CORE JAVASCRIPT MODULE
   Developed with premium UI/UX standards

   Template Name: Spark Admin
   Version: 1.0 
   Author: Spark Admin Team 
   Email: hello.sparkadmin@gmail.com
   URL: https://sparkadmin.web.id
========================================================================
*/

document.addEventListener('DOMContentLoaded', function () {
    const ADMIN_STORAGE_KEY = 'greentrash_admin_data_v2';

    function getAdminChartData(data) {
        const deposits = data && Array.isArray(data.deposits) ? data.deposits : [];
        const withdrawals = data && Array.isArray(data.withdrawals) ? data.withdrawals : [];
        const dates = [];
        const dateKeys = [];
        const now = new Date();
        for (let offset = 7; offset >= 0; offset -= 1) {
            const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
            dates.push(date);
            dateKeys.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`);
        }
        const dateCounts = function (field) {
            const counts = Object.fromEntries(dateKeys.map(key => [key, 0]));
            deposits.forEach(function (deposit) {
                if (!deposit[field]) return;
                const date = new Date(deposit[field]);
                if (Number.isNaN(date.getTime())) return;
                const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                if (Object.prototype.hasOwnProperty.call(counts, key)) counts[key] += 1;
            });
            return dateKeys.map(key => counts[key]);
        };
        const inProgressStatuses = ['perlu_penugasan', 'dijadwalkan', 'diangkut'];
        const pending = deposits.filter(item => item.status === 'menunggu_konfirmasi').length +
            withdrawals.filter(item => item.status === 'menunggu').length;
        const inProgress = deposits.filter(item => inProgressStatuses.includes(item.status)).length;
        const completed = deposits.filter(item => item.status === 'selesai').length +
            withdrawals.filter(item => item.status === 'berhasil').length;

        return {
            categories: dates.map((date, index) => index === dates.length - 1
                ? 'Hari ini'
                : date.toLocaleDateString('id-ID', { weekday: 'short' })),
            activity: [
                { name: 'Pengajuan', data: dateCounts('createdAt') },
                { name: 'Selesai', data: dateCounts('completedAt') }
            ],
            statuses: [pending, inProgress, completed],
            pending: deposits.filter(item => item.status === 'menunggu_konfirmasi').length,
            warehouse: deposits.filter(item => item.status === 'diangkut').length
        };
    }

    function readAdminChartData() {
        try {
            const stored = localStorage.getItem(ADMIN_STORAGE_KEY);
            return getAdminChartData(stored ? JSON.parse(stored) : null);
        } catch (error) {
            console.error('Unable to read local data for dashboard charts.', error);
            return getAdminChartData(null);
        }
    }
    const initialChartData = readAdminChartData();
    const chartRenderPromises = [];
    let revenueChart;
    let viewsChart;
    let incomeSpark;
    let returnSpark;
    let chartDataBeforeReady = null;

    function updateAdminCharts(data) {
        const metrics = getAdminChartData(data);
        if (revenueChart) {
            revenueChart.updateOptions({ xaxis: { categories: metrics.categories } });
            revenueChart.updateSeries(metrics.activity);
        }
        if (viewsChart) viewsChart.updateSeries(metrics.statuses);
        if (incomeSpark) incomeSpark.updateSeries([{ name: 'Menunggu verifikasi', data: [metrics.pending] }]);
        if (returnSpark) returnSpark.updateSeries([{ name: 'Menunggu gudang', data: [metrics.warehouse] }]);
    }

    // -----------------------------------------------------------------
    // 1. Mobile Sidebar Toggle & Backdrop Overlay
    // -----------------------------------------------------------------
    const sidebar = document.querySelector('.sidebar-wrapper');
    const toggleBtn = document.querySelector('.sidebar-toggle-btn');
    
    // Create and append backdrop overlay for mobile sidebar
    let overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            sidebar.classList.toggle('show');
            overlay.classList.toggle('show', sidebar.classList.contains('show'));
        });

        // Close sidebar when clicking on backdrop overlay
        overlay.addEventListener('click', function () {
            sidebar.classList.remove('show');
            overlay.classList.remove('show');
        });
    }


    // -----------------------------------------------------------------
    // 2. Revenue Chart (Vertical Bar Chart - Income vs Expenses)
    // -----------------------------------------------------------------
    const revenueChartEl = document.querySelector('#revenue-chart');
    if (revenueChartEl) {
        const revenueChartOptions = {
            series: initialChartData.activity,
            chart: {
                type: 'bar',
                height: 220,
                stacked: false,
                toolbar: {
                    show: false
                },
                zoom: {
                    enabled: false
                },
                fontFamily: 'Plus Jakarta Sans, sans-serif'
            },
            colors: ['#072F1F', '#B4F105'], // Dark Green (Income), Lime Green (Expenses)
            states: {
                hover: {
                    filter: {
                        type: 'none'
                    }
                }
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    columnWidth: '48%',
                    borderRadius: 0
                },
            },
            dataLabels: {
                enabled: false
            },
            stroke: {
                show: true,
                width: 2,
                colors: ['transparent']
            },
            legend: {
                show: false // Custom legends are drawn statically in HTML to match reference layout
            },
            grid: {
                borderColor: '#E9EFEF',
                strokeDashArray: 4,
                yaxis: {
                    lines: {
                        show: true
                    }
                },
                xaxis: {
                    lines: {
                        show: false
                    }
                },
                padding: {
                    top: 0,
                    right: 0,
                    bottom: 0,
                    left: 0
                }
            },
            xaxis: {
                categories: initialChartData.categories,
                labels: {
                    style: {
                        colors: '#6C7E75',
                        fontSize: '11px',
                        fontWeight: 500
                    }
                },
                axisBorder: {
                    show: false
                },
                axisTicks: {
                    show: false
                }
            },
            yaxis: {
                labels: {
                    show: false // Hides absolute numbers to match simplified reference chart style
                }
            },
            fill: {
                opacity: 1
            },
            tooltip: {
                y: {
                    formatter: function (val) {
                        return val + " transaksi";
                    }
                },
                theme: 'dark'
            }
        };

        revenueChart = new ApexCharts(revenueChartEl, revenueChartOptions);
        chartRenderPromises.push(revenueChart.render());
    }

    // -----------------------------------------------------------------
    // 3. Total View Performance Chart (Donut Chart)
    // -----------------------------------------------------------------
    const viewsChartEl = document.querySelector('#views-chart');
    if (viewsChartEl) {
        const viewsChartOptions = {
            series: initialChartData.statuses,
            chart: {
                type: 'donut',
                height: 250,
                fontFamily: 'Plus Jakarta Sans, sans-serif'
            },
            labels: ['Menunggu', 'Dalam proses', 'Selesai'],
            colors: ['#B4F105', '#051C12', '#F97316'], // Lime, Forest Dark, Orange
            states: {
                hover: {
                    filter: {
                        type: 'none'
                    }
                }
            },
            legend: {
                show: false // Custom HTML legend used below the chart
            },
            dataLabels: {
                enabled: false
            },
            plotOptions: {
                pie: {
                    donut: {
                        size: '72%',
                        background: 'transparent',
                        labels: {
                            show: true,
                            name: {
                                show: true,
                                fontSize: '12px',
                                fontWeight: 500,
                                color: '#6C7E75',
                                offsetY: -8
                            },
                            value: {
                                show: true,
                                fontSize: '26px',
                                fontWeight: 800,
                                color: '#0B130F',
                                offsetY: 8,
                                formatter: function (val) {
                                    return val;
                                }
                            },
                            total: {
                                show: true,
                                label: 'Transaksi',
                                fontSize: '11px',
                                fontWeight: 500,
                                color: '#6C7E75',
                                formatter: function (w) {
                                    return w.globals.seriesTotals.reduce((total, value) => total + value, 0);
                                }
                            }
                        }
                    }
                }
            },
            tooltip: {
                theme: 'dark'
            }
        };

        viewsChart = new ApexCharts(viewsChartEl, viewsChartOptions);
        chartRenderPromises.push(viewsChart.render());
    }

    // -----------------------------------------------------------------
    // 4. Sparkline Charts (Net Income & Total Return)
    // -----------------------------------------------------------------
    const incomeSparkOptions = {
        series: [{
            name: 'Menunggu verifikasi',
            data: [initialChartData.pending]
        }],
        chart: {
            type: 'area',
            height: 45,
            sparkline: {
                enabled: true
            },
            fontFamily: 'Plus Jakarta Sans, sans-serif'
        },
        stroke: {
            curve: 'smooth',
            width: 2
        },
        fill: {
            opacity: 0.1,
            type: 'solid'
        },
        colors: ['#22C55E'], // Green color matching trend-up
        tooltip: {
            fixed: {
                enabled: false
            },
            x: {
                show: false
            },
            y: {
                title: {
                    formatter: function (seriesName) {
                        return '';
                    }
                }
            },
            marker: {
                show: false
            }
        }
    };

    const returnSparkOptions = {
        series: [{
            name: 'Menunggu gudang',
            data: [initialChartData.warehouse]
        }],
        chart: {
            type: 'area',
            height: 45,
            sparkline: {
                enabled: true
            },
            fontFamily: 'Plus Jakarta Sans, sans-serif'
        },
        stroke: {
            curve: 'smooth',
            width: 2
        },
        fill: {
            opacity: 0.1,
            type: 'solid'
        },
        colors: ['#EF4444'], // Red color matching trend-down
        tooltip: {
            fixed: {
                enabled: false
            },
            x: {
                show: false
            },
            y: {
                title: {
                    formatter: function (seriesName) {
                        return '';
                    }
                }
            },
            marker: {
                show: false
            }
        }
    };

    const incomeSparkEl = document.querySelector('#income-sparkline');
    if (incomeSparkEl) {
        incomeSpark = new ApexCharts(incomeSparkEl, incomeSparkOptions);
        chartRenderPromises.push(incomeSpark.render());
    }

    const returnSparkEl = document.querySelector('#return-sparkline');
    if (returnSparkEl) {
        returnSpark = new ApexCharts(returnSparkEl, returnSparkOptions);
        chartRenderPromises.push(returnSpark.render());
    }

    document.addEventListener('greentrash:data-updated', function (event) {
        if (chartRenderPromises.length && chartDataBeforeReady === null) {
            chartDataBeforeReady = event.detail;
            return;
        }
        updateAdminCharts(event.detail);
    });

    Promise.all(chartRenderPromises).then(function () {
        if (chartDataBeforeReady) updateAdminCharts(chartDataBeforeReady);
    }).catch(function (error) {
        console.error('Unable to render Admin dashboard charts.', error);
    });

    // -----------------------------------------------------------------
    // 5. Flatpickr Date Range Picker Initialization
    // -----------------------------------------------------------------
    const datePickerTrigger = document.querySelector('#date-picker-trigger');
    const selectedRangeText = document.querySelector('#selected-date-range');
    
    if (datePickerTrigger && selectedRangeText) {
        flatpickr(datePickerTrigger, {
            mode: 'range',
            dateFormat: 'Y-m-d',
            defaultDate: ['2026-01-12', '2026-01-23'],
            onValueUpdate: function (selectedDates, dateStr, instance) {
                if (selectedDates.length === 2) {
                    const startStr = instance.formatDate(selectedDates[0], 'F j, Y');
                    const endStr = instance.formatDate(selectedDates[1], 'F j, Y');
                    selectedRangeText.textContent = `${startStr} - ${endStr}`;
                } else if (selectedDates.length === 1) {
                    const startStr = instance.formatDate(selectedDates[0], 'F j, Y');
                    selectedRangeText.textContent = startStr;
                }
            }
        });
    }

    const pickupScheduleInput = document.querySelector('#deposit-schedule');
    if (pickupScheduleInput && typeof window.flatpickr === 'function') {
        const pickupSchedulePicker = window.flatpickr(pickupScheduleInput, {
            enableTime: true,
            time_24hr: true,
            minuteIncrement: 15,
            dateFormat: 'Y-m-d\\TH:i',
            defaultDate: new Date(),
            minDate: 'today',
            altInput: true,
            altFormat: 'l, j F Y, H:i',
            altInputClass: 'form-control-custom',
            allowInput: false,
            disableMobile: true,
            locale: {
                firstDayOfWeek: 1,
                weekdays: {
                    shorthand: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
                    longhand: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
                },
                months: {
                    shorthand: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
                    longhand: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
                }
            }
        });
        if (pickupSchedulePicker.altInput) {
            pickupSchedulePicker.altInput.id = 'pickup-schedule-display';
            pickupSchedulePicker.altInput.required = true;
            pickupSchedulePicker.altInput.setAttribute('aria-describedby', 'pickup-schedule-help');
            document.querySelector('label[for="deposit-schedule"]').setAttribute('for', 'pickup-schedule-display');
        }
    }

    // -----------------------------------------------------------------
    // 6. Desktop Sidebar Minimize Interaction
    // -----------------------------------------------------------------
    const desktopToggleBtn = document.querySelector('#desktop-sidebar-toggle');
    if (desktopToggleBtn) {
        desktopToggleBtn.addEventListener('click', function () {
            document.body.classList.toggle('sidebar-minimized');
            
            // Toggle icon direction
            const icon = desktopToggleBtn.querySelector('i');
            if (icon) {
                if (document.body.classList.contains('sidebar-minimized')) {
                    icon.className = 'bi bi-chevron-bar-right';
                } else {
                    icon.className = 'bi bi-chevron-bar-left';
                }
            }
            
            // Trigger a window resize event so that charts (ApexCharts) redraw correctly
            setTimeout(() => {
                window.dispatchEvent(new Event('resize'));
            }, 300);
        });
    }

    // -----------------------------------------------------------------
    // 7. Fullscreen Toggle Interaction
    // -----------------------------------------------------------------
    const fullscreenBtn = document.querySelector('#btn-fullscreen');
    const searchInput = document.querySelector('#main-search');
    if (searchInput) {
        searchInput.addEventListener('input', function () {
            const query = searchInput.value.trim().toLowerCase();
            document.querySelectorAll('.admin-data-table tbody tr').forEach(function (row) {
                const rowText = row.textContent || '';
                row.hidden = !rowText.toLowerCase().includes(query);
            });
        });
    }

    document.querySelectorAll('#logout-link, #sidebar-logout-link').forEach(function (logoutLink) {
        logoutLink.addEventListener('click', function () {
            localStorage.removeItem('bank_sampah_role');
            localStorage.removeItem('bank_sampah_user_id');
            localStorage.removeItem('bank_sampah_display_name');
        });
    });

    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', function () {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().then(() => {
                    updateFullscreenIcon(true);
                }).catch(err => {
                    console.error(`Error attempting to enable fullscreen mode: ${err.message}`);
                });
            } else {
                document.exitFullscreen().then(() => {
                    updateFullscreenIcon(false);
                }).catch(err => {
                    console.error(`Error attempting to exit fullscreen mode: ${err.message}`);
                });
            }
        });

        function updateFullscreenIcon(isFullscreen) {
            const icon = fullscreenBtn.querySelector('i');
            if (icon) {
                if (isFullscreen) {
                    icon.className = 'bi bi-fullscreen-exit';
                } else {
                    icon.className = 'bi bi-arrows-fullscreen';
                }
            }
        }

        // Listen for browser native fullscreen changes (e.g. Esc key)
        document.addEventListener('fullscreenchange', () => {
            if (document.fullscreenElement) {
                updateFullscreenIcon(true);
            } else {
                updateFullscreenIcon(false);
            }
        });
    }
});
