import React, { useRef, useEffect, useState } from 'react';
import Chart from 'chart.js/auto';

const AgeChart = ({ inventoryItems }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const [activeBar, setActiveBar] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!inventoryItems || inventoryItems.length === 0) return;

    // Clean up previous chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Group items by age
    const ageGroups = {
      'New (< 1 year)': 0,
      '1-2 years': 0,
      '3-5 years': 0,
      '6-10 years': 0,
      '10+ years': 0,
    };

    inventoryItems.forEach((item) => {
      const age = item.age || 0;
      if (age < 1) {
        ageGroups['New (< 1 year)'] += 1;
      } else if (age < 3) {
        ageGroups['1-2 years'] += 1;
      } else if (age < 6) {
        ageGroups['3-5 years'] += 1;
      } else if (age < 11) {
        ageGroups['6-10 years'] += 1;
      } else {
        ageGroups['10+ years'] += 1;
      }
    });

    const ctx = chartRef.current.getContext('2d');
    const chartContainer = chartRef.current;

    // Create data for chart
    const labels = Object.keys(ageGroups);
    const data = Object.values(ageGroups);

    // Color gradient from green (new) to red (old)
    const colors = [
      '#16a34a', // green-600 for new
      '#65a30d', // lime-600 for 1-2 years
      '#ca8a04', // yellow-600 for 3-5 years
      '#ea580c', // orange-600 for 6-10 years
      '#dc2626', // red-600 for 10+ years
    ];

    // Create chart
    chartInstance.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Items',
            data,
            backgroundColor: colors,
            borderColor: 'transparent',
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            enabled: false // Disable default tooltips
          },
        },
        onHover: (event, elements) => {
          if (elements && elements.length > 0) {
            const element = elements[0];
            const index = element.index;
            const label = labels[index];
            const value = data[index];
            const total = data.reduce((a, b) => a + b, 0);
            const percentage = total ? Math.round((value / total) * 100) : 0;
            
            // Calculate position for tooltip
            const rect = chartContainer.getBoundingClientRect();
            const barMeta = chartInstance.current.getDatasetMeta(0).data[index];
            
            setActiveBar({
              label,
              value,
              percentage,
              color: colors[index]
            });
            
            setTooltipPosition({
              left: barMeta.x,
              top: barMeta.y - 10 // Reduced offset above the bar
            });
          } else {
            setActiveBar(null);
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
            },
          },
        },
      },
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [inventoryItems]);

  if (!inventoryItems || inventoryItems.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-400">No data available</p>
      </div>
    );
  }

  return (
    <div className="relative h-60">
      <canvas ref={chartRef} />
      
      {/* Custom tooltip */}
      {activeBar && (
        <div 
          className="absolute z-10 pointer-events-none"
          style={{
            left: tooltipPosition.left + 'px',
            top: tooltipPosition.top + 'px',
            transform: 'translate(-50%, -100%)'
          }}
        >
          <div className="bg-white rounded-md shadow-sm p-1.5 border border-gray-200 mb-1.5 min-w-[100px] text-xs">
            <div className="flex items-center gap-1 mb-0.5">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: activeBar.color }}
              ></div>
              <span className="font-semibold text-gray-700">{activeBar.label}</span>
            </div>
            <div className="text-xs text-gray-600 flex justify-between gap-1">
              <span>{activeBar.value} items</span>
              <span>({activeBar.percentage}%)</span>
            </div>
          </div>
          <div 
            className="w-1.5 h-1.5 transform rotate-45 bg-white border-r border-b border-gray-200 absolute left-1/2 -ml-0.5"
            style={{ bottom: '-0.75px' }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default AgeChart; 