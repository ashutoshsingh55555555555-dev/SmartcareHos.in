import React from "react"

export const LoadingSkeleton = ({ count = 3, width = "100%", height = "100px" }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px", width }}>
    {Array(count).fill(0).map((_, i) => (
      <div key={i} style={{
        background: "linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.5s infinite",
        height,
        borderRadius: "8px"
      }} />
    ))}
  </div>
)

export const CardSkeleton = () => (
  <div style={{
    background: "white",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
  }}>
    <LoadingSkeleton count={1} height="20px" />
    <div style={{ marginTop: "10px" }}>
      <LoadingSkeleton count={1} height="16px" />
    </div>
  </div>
)

export default LoadingSkeleton
