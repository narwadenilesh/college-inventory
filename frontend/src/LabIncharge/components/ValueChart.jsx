import React, { useRef, useEffect, useState } from 'react';
import Chart from 'chart.js/auto';
import { getChartColors, formatCurrency } from '../utils/helpers';

const ValueChart = ({ inventoryItems }) => {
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

    // Group items by lab or type
    const labData = inventoryItems.reduce((acc, item) => {
      const lab = item.lab || 'Unknown';
      if (!acc[lab]) {
        acc[lab] = { 
          count: 0, 
          totalValue: 0 
        };
      }
      acc[lab].count += 1;
      acc[lab].totalValue += Number(item.price || 0);
      return acc;
    }, {});

    // Sort labs by total value in descending order
    const sortedLabs = Object.entries(labData)
      .sort((a, b) => b[1].totalValue - a[1].totalValue)
      .slice(0, 6); // Take top 6 labs for visual clarity

    const ctx = chartRef.current.getContext('2d');
    const chartContainer = chartRef.current;
    const colors = getChartColors(sortedLabs.length);

    // Create chart
    chartInstance.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sortedLabs.map(([lab]) => lab),
        datasets: [
          {
            label: 'Asset Value',
            data: sortedLabs.map(([, data]) => data.totalValue),
            backgroundColor: colors,
            borderColor: 'transparent',
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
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
            const lab = sortedLabs[index][0];
            const value = sortedLabs[index][1].totalValue;
            const count = sortedLabs[index][1].count;
            
            // Calculate position for tooltip
            const rect = chartContainer.getBoundingClientRect();
            const barMeta = chartInstance.current.getDatasetMeta(0).data[index];
            
            // Check if tooltip would go off the right edge
            const rightSideSpace = rect.width - barMeta.x;
            const tooltipWidth = 110; // Reduced tooltip width
            const tooltipPosition = rightSideSpace < tooltipWidth + 20 ? 'left' : 'right';
            
            setActiveBar({
              lab,
              value,
              count,
              color: colors[index],
              position: tooltipPosition
            });
            
            setTooltipPosition({
              left: tooltipPosition === 'right' ? barMeta.x + 15 : barMeta.x - 15, // Smaller offset
              top: barMeta.y
            });
          } else {
            setActiveBar(null);
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return formatCurrency(value);
              },
            },
          },
          y: {
            ticks: {
              maxRotation: 0,
              autoSkip: false,
              font: {
                size: 11,
              },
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
            transform: `translate(${activeBar.position === 'right' ? '0' : '-100%'}, -50%)`
          }}
        >
          <div className="bg-white rounded-md shadow-sm p-1.5 border border-gray-200 min-w-[110px] text-xs">
            <div className="flex items-center gap-1 mb-0.5">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: activeBar.color }}
              ></div>
              <span className="font-semibold text-gray-700 truncate max-w-[80px]">{activeBar.lab}</span>
            </div>
            <div className="text-xs text-gray-600">
              <div className="flex justify-between gap-1 items-center">
                <span className="text-gray-500">Value:</span>
                <span className="font-medium">{formatCurrency(activeBar.value)}</span>
              </div>
              <div className="flex justify-between gap-1 items-center">
                <span className="text-gray-500">Items:</span>
                <span>{activeBar.count}</span>
              </div>
            </div>
          </div>
          <div 
            className={`w-1.5 h-1.5 transform rotate-45 bg-white absolute top-1/2 -translate-y-1/2`}
            style={{ 
              [activeBar.position === 'right' ? 'left' : 'right']: '-0.75px',
              borderLeft: activeBar.position === 'right' ? '1px solid #e5e7eb' : 'none',
              borderTop: activeBar.position === 'right' ? '1px solid #e5e7eb' : 'none',
              borderRight: activeBar.position === 'right' ? 'none' : '1px solid #e5e7eb',
              borderBottom: activeBar.position === 'right' ? 'none' : '1px solid #e5e7eb'
            }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default ValueChart; 