import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';

export default function HomeScreen() {
  const [listening, setListening] = useState(false);

  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.12,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [pulse]);

  const speak = () => {
    Speech.speak("Hello! I am NOVA. How can I help you?", {
      language: 'en-US',
      pitch: 1.05,
      rate: 0.95,
    });
  };

  const toggleListening = () => {
    setListening(!listening);

    if (!listening) {
      Speech.speak('NOVA is ready. Voice input will be connected next.');
    } else {
      Speech.stop();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>NOVA</Text>
          <Text style={styles.subtitle}>PERSONAL AI ASSISTANT</Text>
        </View>

        <View style={styles.online}>
          <View style={styles.dot} />
          <Text style={styles.onlineText}>ONLINE</Text>
        </View>
      </View>

      <View style={styles.main}>
        <Text style={styles.greeting}>Hello, Sri.</Text>
        <Text style={styles.description}>
          How can I help you today?
        </Text>

        <View style={styles.orbContainer}>
          <Animated.View
            style={[
              styles.orbGlow,
              { transform: [{ scale: pulse }] },
            ]}
          />

          <View style={styles.orbOuter}>
            <View style={styles.orbMiddle}>
              <View style={styles.orbInner}>
                <Text style={styles.orbLetter}>N</Text>
              </View>
            </View>
          </View>
        </View>

        <Text style={styles.status}>
          {listening ? 'LISTENING' : 'READY'}
        </Text>

        <Text style={styles.hint}>
          {listening
            ? 'NOVA is waiting for your voice'
            : 'Tap the microphone to get started'}
        </Text>

        <Pressable
          onPress={toggleListening}
          style={({ pressed }) => [
            styles.micButton,
            listening && styles.micActive,
            pressed && { opacity: 0.7 },
          ]}
        >
          <Text style={styles.micIcon}>
            {listening ? '■' : '🎙'}
          </Text>
        </Pressable>

        <Text style={styles.tapText}>
          {listening ? 'TAP TO STOP' : 'TAP TO TALK'}
        </Text>

        <Pressable style={styles.speakButton} onPress={speak}>
          <Text style={styles.speakText}>▶  TEST NOVA VOICE</Text>
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          NOVA AI  •  YOUR WORLD, YOUR ASSISTANT
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050814',
    paddingHorizontal: 25,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 6,
  },

  subtitle: {
    color: '#7285A9',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 5,
  },

  online: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10251F',
    padding: 10,
    borderRadius: 20,
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 10,
    backgroundColor: '#35E6A1',
    marginRight: 7,
  },

  onlineText: {
    color: '#35E6A1',
    fontSize: 10,
    fontWeight: 'bold',
  },

  main: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  greeting: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '600',
  },

  description: {
    color: '#8592AC',
    fontSize: 15,
    marginTop: 10,
  },

  orbContainer: {
    width: 270,
    height: 270,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 35,
  },

  orbGlow: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 150,
    backgroundColor: '#245DDB',
    opacity: 0.2,
  },

  orbOuter: {
    width: 215,
    height: 215,
    borderRadius: 120,
    backgroundColor: '#122D64',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#376DE0',
  },

  orbMiddle: {
    width: 175,
    height: 175,
    borderRadius: 100,
    backgroundColor: '#194C9C',
    justifyContent: 'center',
    alignItems: 'center',
  },

  orbInner: {
    width: 130,
    height: 130,
    borderRadius: 70,
    backgroundColor: '#438CFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#B2D4FF',
  },

  orbLetter: {
    color: '#FFFFFF',
    fontSize: 75,
    fontWeight: '200',
  },

  status: {
    color: '#72B6FF',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 5,
    marginTop: 20,
  },

  hint: {
    color: '#8794AC',
    fontSize: 12,
    marginTop: 10,
  },

  micButton: {
    width: 75,
    height: 75,
    borderRadius: 50,
    backgroundColor: '#286CE0',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    borderWidth: 2,
    borderColor: '#8BB9FF',
  },

  micActive: {
    backgroundColor: '#B53C58',
    borderColor: '#FF9AAA',
  },

  micIcon: {
    fontSize: 28,
    color: '#FFFFFF',
  },

  tapText: {
    color: '#8EA4C7',
    fontSize: 10,
    letterSpacing: 3,
    marginTop: 12,
  },

  speakButton: {
    marginTop: 25,
    paddingVertical: 13,
    paddingHorizontal: 22,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#284777',
    backgroundColor: '#101B32',
  },

  speakText: {
    color: '#A8C8FF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  footer: {
    alignItems: 'center',
    paddingBottom: 18,
  },

  footerText: {
    color: '#465574',
    fontSize: 9,
    letterSpacing: 2,
  },
});