import React, { useRef, useEffect, useState } from 'react';
import Chart from 'chart.js/auto';
import { getChartColors, formatPercentage } from '../utils/helpers';

const StatusChart = ({ stats }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const [activeSegment, setActiveSegment] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!stats) return;

    // Clean up previous chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    
    // Create data for chart
    const data = [
      { label: 'Working', value: stats.working },
      { label: 'Damaged', value: stats.damaged },
      { label: 'Under Repair', value: stats.underRepair },
    ];
    
    const colors = [
      '#16a34a', // green-600 for working
      '#dc2626', // red-600 for damaged
      '#ca8a04', // yellow-600 for under repair
    ];

    const chartContainer = chartRef.current;

    // Create chart
    chartInstance.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.map(item => item.label),
        datasets: [
          {
            data: data.map(item => item.value),
            backgroundColor: colors,
            borderColor: colors.map(color => color.replace('0.8', '1')),
            borderWidth: 1,
            hoverOffset: 5,
          },
        ],
      },
      options: {
        cutout: '70%',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              usePointStyle: true,
              pointStyle: 'circle',
            },
          },
          tooltip: {
            enabled: false // Disable default tooltips
          },
        },
        onHover: (event, elements) => {
          if (elements && elements.length > 0) {
            const element = elements[0];
            const index = element.index;
            const label = data[index].label;
            const value = data[index].value;
            const total = data.reduce((sum, item) => sum + item.value, 0);
            const percentage = total ? Math.round((value / total) * 100) : 0;
            
            // Calculate position for tooltip
            const rect = chartContainer.getBoundingClientRect();
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Calculate angle based on the segment
            const dataset = chartInstance.current.data.datasets[0];
            const meta = chartInstance.current.getDatasetMeta(0);
            const arc = meta.data[index];
            const centerAngle = arc.startAngle + (arc.endAngle - arc.startAngle) / 2;
            
            // Calculate position based on angle - offset from chart edge
            const radius = Math.min(centerX, centerY) * 1.2; // 20% outside the chart
            const xPos = centerX + Math.cos(centerAngle) * radius;
            const yPos = centerY + Math.sin(centerAngle) * radius;
            
            setActiveSegment({
              label,
              value,
              percentage,
              color: colors[index]
            });
            
            setTooltipPosition({
              left: xPos,
              top: yPos
            });
          } else {
            setActiveSegment(null);
          }
        }
      },
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [stats]);

  if (!stats) return null;

  const total = stats.total || 0;

  // Calculate percentages for the center text
  const workingPercentage = total ? Math.round((stats.working / total) * 100) : 0;

  return (
    <div className="relative h-60">
      <canvas ref={chartRef} />
      
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <p className="text-3xl font-bold text-indigo-600">{workingPercentage}%</p>
        <p className="text-xs text-gray-500">Working</p>
      </div>
      
      {/* Custom tooltip */}
      {activeSegment && (
        <div 
          className="absolute z-10 pointer-events-none"
          style={{
            left: tooltipPosition.left + 'px',
            top: tooltipPosition.top + 'px',
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div className="bg-white rounded-md shadow-sm p-1.5 border border-gray-200 transform -translate-y-full mb-1.5 min-w-[100px] text-xs">
            <div className="flex items-center gap-1 mb-0.5">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: activeSegment.color }}
              ></div>
              <span className="font-semibold text-gray-700">{activeSegment.label}</span>
            </div>
            <div className="text-xs text-gray-600 flex justify-between gap-1">
              <span>{activeSegment.value} items</span>
              <span>({activeSegment.percentage}%)</span>
            </div>
          </div>
          <div 
            className="w-1.5 h-1.5 transform rotate-45 bg-white border-r border-b border-gray-200 absolute left-1/2 -ml-0.5"
            style={{ top: '-3px' }}
          ></div>
        </div>
      )}
    </div>
  );
};

export default StatusChart; 