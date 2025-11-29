"use client"

import React from "react"
import { useSearchParams } from "next/navigation"

const Error = () => {
  const params = useSearchParams()
  const msg = params.get("msg")

  return (
    <div>
      <h1>Error</h1>
      <p>{msg || "Unknown error"}</p>
    </div>
  )
}

export default Error
