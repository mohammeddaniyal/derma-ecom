"use client"

import React from "react"
import { HttpTypes } from "@medusajs/types"

type MyInformationProps = {
  customer: HttpTypes.StoreCustomer
}

const ProfileEmail: React.FC<MyInformationProps> = ({ customer }) => {
  return (
    <div className="text-small-regular" data-testid="account-email-editor">
      <div className="flex flex-col gap-y-1">
        <span className="uppercase text-ui-fg-base">Email</span>
        <span className="font-semibold" data-testid="current-info">
          {customer.email}
        </span>
        <span className="text-ui-fg-subtle">
          Email changes require verification and are not enabled in self-service profile settings.
        </span>
      </div>
    </div>
  )
}

export default ProfileEmail
