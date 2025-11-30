"use client"

import React from "react"
import { useSearchParams } from "next/navigation"

const Error = () => {
  const params = useSearchParams()
  const msg = params.get("msg")

  return (
 <div className="pt-44 pt-12">
  <h1 className="text-2xl font-bold">Error</h1>
  <p>{msg || "Unknown error"}</p>
</div>



  )
}

export default Error
