import React from 'react'

const Alerts = (propsOrType, legacyMsg) => {
  let type = 'info'
  let msg = ''

  if (typeof propsOrType === 'object' && propsOrType !== null) {
    type = propsOrType.type ?? 'info'
    msg = propsOrType.msg ?? ''
  } else {
    type = propsOrType ?? 'info'
    msg = legacyMsg ?? ''
  }

  if (type === 'info') type = 'brand'

  const stylesByType = {
    success: 'p-4 mb-4 text-sm text-green-800 rounded-base bg-green-100 border border-green-200',
    error: 'p-4 mb-4 text-sm text-red-800 rounded-base bg-red-100 border border-red-200',
    warning: 'p-4 mb-4 text-sm text-yellow-800 rounded-base bg-yellow-100 border border-yellow-200',
    brand: 'p-4 mb-4 text-sm text-blue-800 rounded-base bg-blue-100 border border-blue-200',
  }

  const alertClassName = stylesByType[type] || stylesByType.brand

  return (
    <div>
        <div className={alertClassName} role="alert">
        <span className="font-medium">{type} alert!</span> {msg}
        </div>
    </div>
  )
}

export default Alerts
