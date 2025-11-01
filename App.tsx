/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { DimensionValue, Platform, StatusBar, StyleSheet, Text, useColorScheme, View, } from 'react-native';
import { ReadiumView } from 'react-native-readium';
import type { File, Link, Locator, ReadiumProps } from 'react-native-readium';
import RNFS from 'react-native-fs';
import { useEffect, useRef, useState } from 'react';
import { TableOfContents } from './components/TableOfContent';
import { ReaderButton } from './components/ReaderButton';
import { PreferencesEditor } from './components/PreferencesEditor';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const ref = useRef<any>(undefined);
  const [file, setFile] = useState<File>();
  const [toc, setToc] = useState<Link[] | null>([]);
  const [location, setLocation] = useState<Locator | Link>();
  const [preferences, setPreferences] = useState<ReadiumProps['preferences']>({
    theme: 'dark',
  });
  const EPUB_URL = 'https://i-map.vn/dostoyevsky-white-nights-and-other-stories.epub';
  const EPUB_PATH = `${RNFS.DocumentDirectoryPath}/dostoyevsky-white-nights-and-other-stories.epub`;
  const INITIAL_LOCATION: Locator = {
    href: '/OPS/main3.xml',
    title: 'Chapter 2 - The Carpet-Bag',
    type: 'application/xhtml+xml',
    target: 27,
    locations: {
      position: 24,
      progression: 0,
      totalProgression: 0.03392330383480826,
    },
  };

  useEffect(() => {
    async function run() {

      if (Platform.OS === 'web') {
        setFile({
          url: EPUB_URL,
          initialLocation: INITIAL_LOCATION,
        });
      } else {
        const exists = await RNFS.exists(EPUB_PATH);
        if (!exists) {
          console.log(`Downloading file: '${EPUB_URL}'`);
          const { promise } = RNFS.downloadFile({
            fromUrl: EPUB_URL,
            toFile: EPUB_PATH,
            background: true,
            discretionary: true,
          });

          // wait for the download to complete
          await promise;
        } else {
          console.log('File already exists. Skipping download.');
        }

        setFile({
          url: EPUB_PATH,
          initialLocation: INITIAL_LOCATION,
        });
      }
    }

    run();
  }, []);

  if (file) {
    return (
      <View style={styles.container}>
        <View style={styles.controls}>
          <View style={styles.button}>
            <TableOfContents
              items={toc}
              onPress={(loc) => setLocation({
                href: loc.href,
                type: 'application/xhtml+xml',
                title: loc.title || '',
              })}
            />
          </View>
          <View style={styles.button}>
            <PreferencesEditor
              preferences={preferences}
              onChange={setPreferences}
            />
          </View>
        </View>

        <View style={styles.reader}>
          {Platform.OS === 'web' ? (
            <ReaderButton
              name="chevron-left"
              style={{ width: '10%' }}
              onPress={() => ref.current?.prevPage()}
            />
          ) : null}
          <View style={styles.readiumContainer}>
            <ReadiumView
              ref={ref}
              file={file}
              location={location}
              preferences={preferences}
              onLocationChange={(locator: Locator) => setLocation(locator)}
              onTableOfContents={(toc: Link[] | null) => {
                if (toc) { setToc(toc); }
              }}
            />
          </View>
          {Platform.OS === 'web' ? (
            <ReaderButton
              name="chevron-right"
              style={{ width: '10%' }}
              onPress={() => ref.current?.nextPage()}
            />
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text>downloading file</Text>
    </View>
  );

  // return (
  //   <SafeAreaProvider>
  //     <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
  //     <ReadiumView
  //       file={file} preferences={{}} />
  //   </SafeAreaProvider>
  // );
}

const styles = StyleSheet.create({
  container: {
    height: (Platform.OS === 'web' ? '100vh' : '100%') as DimensionValue,
  },
  reader: {
    flexDirection: 'row',
    width: '100%',
    height: '90%',
  },
  readiumContainer: {
    width: Platform.OS === 'web' ? '80%' : '100%',
    height: '100%',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  button: {
    margin: 10,
  },
});

export default App;
