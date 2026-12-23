import NewAdContent from '@/app/components/pages/vendor-dashboard/ads/NewAdContent'
import Header from '@/app/components/pages/vendor-dashboard/Header'

export default function PostNewAd() {
  return (
    <div>
      <Header pageTitle="Post New Ad" />

      {/* content */}
      <div className='flex flex-col gap-4 px-4 md:px-16 py-8'>
        <div>
          <NewAdContent />
        </div>
      </div>
    </div>
  )
}
