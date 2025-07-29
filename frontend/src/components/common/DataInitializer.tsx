import { useEffect } from 'react'
import { usePersistentDataStore } from '../../store/persistentDataStore'

const DataInitializer: React.FC = () => {
  const { initializeWithDefaults } = usePersistentDataStore()

  useEffect(() => {
    // Initialize persistent data with defaults on app start
    initializeWithDefaults()
  }, [initializeWithDefaults])

  // This component doesn't render anything
  return null
}

export default DataInitializer 