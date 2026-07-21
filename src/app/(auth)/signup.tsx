import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PixelButton } from '@/components/PixelButton';
import { SectionLabel } from '@/components/SectionLabel';
import { FontFamily, Radius, Spacing, type ThemeColors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useThemeColors, useThemedStyles } from '@/hooks/useTheme';

export default function SignupScreen() {
  const { signUp, signInWithGoogle } = useAuth();
  const Colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    const message = await signUp(email.trim(), password, username.trim());
    setLoading(false);
    if (message) setError(message);
    else setDone(true);
  }

  async function handleGoogle() {
    setError(null);
    setGoogleLoading(true);
    const message = await signInWithGoogle();
    setGoogleLoading(false);
    if (message) setError(message);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <View style={styles.content}>
          <Text style={styles.badge}>✨</Text>
          <Text style={styles.title}>Criar conta</Text>
          <Text style={styles.subtitle}>Comece sua jornada de hábitos hoje</Text>

          {done ? (
            <View style={styles.form}>
              <Text style={styles.success}>
                Conta criada! Verifique seu e-mail para confirmar, depois volte e entre.
              </Text>
              <Link href="/(auth)/login" asChild>
                <PixelButton label="Ir para login" onPress={() => {}} />
              </Link>
            </View>
          ) : (
            <View style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="Como podemos te chamar?"
                placeholderTextColor={Colors.textMuted}
                value={username}
                onChangeText={setUsername}
              />
              <TextInput
                style={styles.input}
                placeholder="E-mail"
                placeholderTextColor={Colors.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <TextInput
                style={styles.input}
                placeholder="Senha (mín. 6 caracteres)"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
              <PixelButton
                label="Criar conta"
                onPress={handleSubmit}
                loading={loading}
                disabled={!email || password.length < 6 || !username}
              />
            </View>
          )}

          {!done && (
            <>
              <SectionLabel text="ou" />
              <PixelButton
                label="Continuar com Google"
                variant="secondary"
                onPress={handleGoogle}
                loading={googleLoading}
              />
            </>
          )}

          {!done && (
            <View style={styles.footer}>
              <Text style={styles.footerText}>Já tem conta?</Text>
              <Link href="/(auth)/login" style={styles.link}>
                Entrar
              </Link>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(Colors: ThemeColors) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    flex: {
      flex: 1,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: Spacing.lg,
      gap: Spacing.lg,
    },
    badge: {
      fontSize: 48,
      textAlign: 'center',
    },
    title: {
      color: Colors.text,
      fontFamily: FontFamily.pixel,
      fontSize: 18,
      textAlign: 'center',
    },
    subtitle: {
      color: Colors.textSecondary,
      textAlign: 'center',
      fontSize: 14,
    },
    form: {
      gap: Spacing.md,
    },
    input: {
      backgroundColor: Colors.card,
      borderWidth: 2,
      borderColor: Colors.cardBorder,
      borderRadius: Radius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.md,
      color: Colors.text,
      fontSize: 15,
    },
    error: {
      color: Colors.hpRed,
      fontSize: 13,
    },
    success: {
      color: Colors.success,
      fontSize: 14,
      textAlign: 'center',
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: Spacing.xs,
    },
    footerText: {
      color: Colors.textSecondary,
    },
    link: {
      color: Colors.primaryLight,
      fontWeight: '700',
    },
  });
}
