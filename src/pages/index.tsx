import CottonMain from '@/parts/CottonMain'
import { Provider, defaultTheme } from '@adobe/react-spectrum'
import Head from 'next/head'

export default function Home() {
  return (
    <>
      <Head>
        <title>Cotton</title>
        <meta name="description" content="Build a form layout with a drag-and-drop widget palette." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Provider theme={defaultTheme} minHeight="100dvh" colorScheme="dark">
        <CottonMain />
      </Provider>
    </>
  )
}
