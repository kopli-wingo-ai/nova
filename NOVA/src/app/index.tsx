import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Linking,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';

export default function HomeScreen() {
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState('READY');
  const [hint, setHint] = useState('Tap the microphone and speak a command');
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  const say = (message: string) => {
    Speech.stop();
    Speech.speak(message, { language: 'en-IN', rate: 0.95, pitch: 1.0 });
  };

  const runOfflineCommand = async (spokenText: string) => {
    const command = spokenText.toLowerCase().trim().replace(/[.!?]/g, '');
    setStatus('THINKING');
    setHint('Processing your command');

    if (/^(hello|hi|hey)( nova)?$/.test(command)) {
      say('Hello! I am NOVA. How can I help you?');
    } else if (command.includes('time')) {
      say(`The time is ${new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`);
    } else if (command.includes('date') || command.includes('today')) {
      say(`Today is ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`);
    } else if (command.includes('stop') || command.includes('be quiet')) {
      Speech.stop();
    } else if (command.includes('open settings') || command === 'settings') {
      say('Opening settings');
      try {
        await Linking.openSettings();
      } catch {
        say('I could not open settings on this device.');
      }
    } else if (command.includes('help') || command.includes('what can you do')) {
      say('I can work offline with commands for the time, date, opening app settings, and greetings. Internet AI answers will be added after a secure AI service is connected.');
    } else {
      say('I heard you, but that is not an offline command yet. Ask me for the time, date, help, or to open settings.');
    }
    setStatus('READY');
    setHint('Tap the microphone to speak again');
  };

  useSpeechRecognitionEvent('start', () => {
    setListening(true);
    setStatus('LISTENING');
    setHint('I am listening. Speak now.');
  });

  useSpeechRecognitionEvent('end', () => {
    setListening(false);
    setStatus('READY');
  });

  useSpeechRecognitionEvent('result', (event) => {
    const transcript = event.results[0]?.transcript?.trim();
    if (event.isFinal && transcript) {
      void runOfflineCommand(transcript);
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    setListening(false);
    setStatus('READY');
    if (event.error === 'not-allowed') {
      setHint('Microphone permission is required. Enable it in app settings.');
      say('Please allow microphone access for NOVA in settings.');
    } else if (event.error === 'language-not-supported' || event.error === 'not-available') {
      setHint('Offline speech recognition is not available for this language on this device.');
      say('Offline voice recognition is not available on this device. Check that an offline speech language is installed.');
    } else {
      setHint('Could not recognize speech. Please try again.');
    }
  });

  const toggleListening = async () => {
    if (listening) {
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    try {
      Speech.stop();
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        setHint('Please allow microphone permission to use voice commands.');
        return;
      }
      setHint('Starting offline voice recognition');
      ExpoSpeechRecognitionModule.start({
        lang: 'en-IN',
        interimResults: false,
        maxAlternatives: 1,
        continuous: false,
        requiresOnDeviceRecognition: true,
      });
    } catch {
      setListening(false);
      setStatus('READY');
      setHint('Voice recognition could not start. Use an Android development build, not Expo Go.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>NOVA</Text>
          <Text style={styles.subtitle}>PERSONAL VOICE ASSISTANT</Text>
        </View>
        <View style={styles.badge}><View style={styles.dot} /><Text style={styles.badgeText}>OFFLINE MODE</Text></View>
      </View>

      <View style={styles.main}>
        <Text style={styles.greeting}>Hello.</Text>
        <Text style={styles.description}>Your voice assistant is ready.</Text>
        <View style={styles.orbContainer}>
          <Animated.View style={[styles.glow, { transform: [{ scale: pulse }] }]} />
          <View style={styles.orbOuter}>
            <View style={styles.orbMiddle}>
              <View style={styles.orbInner}><Text style={styles.orbLetter}>N</Text></View>
            </View>
          </View>
        </View>
        <Text style={styles.status}>{status}</Text>
        <Text style={styles.hint}>{hint}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={listening ? 'Stop listening' : 'Start voice command'}
          onPress={toggleListening}
          style={({ pressed }) => [styles.micButton, listening && styles.micActive, pressed && styles.pressed]}
        >
          <Text style={styles.micIcon}>{listening ? '■' : '🎙'}</Text>
        </Pressable>
        <Text style={styles.tapText}>{listening ? 'TAP TO STOP' : 'TAP TO TALK'}</Text>
        <Text style={styles.privacy}>Voice commands are processed by your device when offline recognition is supported.</Text>
      </View>

      <View style={styles.footer}><Text style={styles.footerText}>NOVA AI • SPEAK LESS, DO MORE</Text></View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050814', paddingHorizontal: 25 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 15 },
  logo: { color: '#FFFFFF', fontSize: 27, fontWeight: '900', letterSpacing: 6 },
  subtitle: { color: '#7285A9', fontSize: 9, letterSpacing: 2, marginTop: 5 },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#10251F', padding: 10, borderRadius: 20 },
  dot: { width: 7, height: 7, borderRadius: 10, backgroundColor: '#35E6A1', marginRight: 7 },
  badgeText: { color: '#35E6A1', fontSize: 9, fontWeight: 'bold' },
  main: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  greeting: { color: '#FFFFFF', fontSize: 32, fontWeight: '600' },
  description: { color: '#8592AC', fontSize: 15, marginTop: 10 },
  orbContainer: { width: 270, height: 270, alignItems: 'center', justifyContent: 'center', marginTop: 28 },
  glow: { position: 'absolute', width: 230, height: 230, borderRadius: 150, backgroundColor: '#245DDB', opacity: 0.22 },
  orbOuter: { width: 215, height: 215, borderRadius: 120, backgroundColor: '#122D64', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#376DE0' },
  orbMiddle: { width: 175, height: 175, borderRadius: 100, backgroundColor: '#194C9C', justifyContent: 'center', alignItems: 'center' },
  orbInner: { width: 130, height: 130, borderRadius: 70, backgroundColor: '#438CFF', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#B2D4FF' },
  orbLetter: { color: '#FFFFFF', fontSize: 75, fontWeight: '200' },
  status: { color: '#72B6FF', fontSize: 13, fontWeight: 'bold', letterSpacing: 5, marginTop: 18 },
  hint: { color: '#AAB8D0', fontSize: 12, marginTop: 10, textAlign: 'center', minHeight: 34 },
  micButton: { width: 75, height: 75, borderRadius: 50, backgroundColor: '#286CE0', justifyContent: 'center', alignItems: 'center', marginTop: 22, borderWidth: 2, borderColor: '#8BB9FF' },
  micActive: { backgroundColor: '#B53C58', borderColor: '#FF9AAA' },
  pressed: { opacity: 0.7 },
  micIcon: { fontSize: 28, color: '#FFFFFF' },
  tapText: { color: '#8EA4C7', fontSize: 10, letterSpacing: 3, marginTop: 12 },
  privacy: { color: '#65738E', fontSize: 10, textAlign: 'center', marginTop: 22, maxWidth: 280, lineHeight: 15 },
  footer: { alignItems: 'center', paddingBottom: 18 },
  footerText: { color: '#465574', fontSize: 9, letterSpacing: 2 },
});
