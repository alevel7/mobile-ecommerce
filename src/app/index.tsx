import { useAuth, useSignUp } from '@clerk/expo'
import { useRouter } from 'expo-router';
import { useState } from 'react'
import { Button, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import Toast from "react-native-toast-message";

export default function MainScreen() {
    const router = useRouter()
    const { isLoaded, isSignedIn } = useAuth()
    const { signUp } = useSignUp()

    const [emailAddress, setEmailAddress] = useState('')
    const [password, setPassword] = useState('')
    const [code, setCode] = useState('')
    const [isVerifying, setIsVerifying] = useState(false)

    const handleSignUp = async () => {
        const { error } = await signUp.password({ emailAddress, password })
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Sign Up Error',
                text2: error.message,
            });
            return
        }

        const { error: sendError } = await signUp.verifications.sendEmailCode()
        if (sendError) {
            // Handle the error in your app.
            Toast.show({
                type: 'error',
                text1: 'Verification Error',
                text2: sendError.message,
            });
            return
        }

        setIsVerifying(true)
    }

    const handleVerify = async () => {
        const { error } = await signUp.verifications.verifyEmailCode({ code })
        if (error) {
            // Handle the error in your app.
            Toast.show({
                type: 'error',
                text1: 'Verification Error',
                text2: error.message,
            });
            return
        }

        const { error: finalizeError } = await signUp.finalize()
        if (finalizeError) {
            // Handle the error in your app.
            Toast.show({
                type: 'error',
                text1: 'Finalization Error',
                text2: finalizeError.message,
            });
            return
        }
    }

    if (!isLoaded) {
        return null
    }

    if (isSignedIn) {
        return router.replace('/(tabs)')
    }

    if (isVerifying) {
        return (
            <View style={styles.container}>
                <TextInput
                    style={styles.input}
                    value={code}
                    placeholder="Enter your verification code"
                    onChangeText={setCode}
                    keyboardType="numeric"
                />
                <Button title="Verify" onPress={handleVerify} />
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <View>
                <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>Sign Up</Text>
            </View>
            <TextInput
                style={styles.input}
                autoCapitalize="none"
                value={emailAddress}
                placeholder="Enter email"
                onChangeText={setEmailAddress}
                keyboardType="email-address"
            />
            <TextInput
                style={styles.input}
                value={password}
                placeholder="Enter password"
                secureTextEntry={true}
                onChangeText={setPassword}
            />
            <TouchableOpacity onPress={handleSignUp} style={[styles.button, styles.signIn]}>
                <Text style={{ color: 'white' }}>Sign Up</Text>
            </TouchableOpacity>
            {/* Required for sign-up flows on Expo web. Clerk skips the browser CAPTCHA on iOS and Android */}
            <View nativeID="clerk-captcha" />
            <View>
                <Text>Already have an account?</Text>
                <TouchableOpacity onPress={() => router.push('/login')} style={[styles.button, styles.signUp]}>
                    <Text style={{ color: 'white' }}>Sign In</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        gap: 12,
        justifyContent: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
    },
    button: {
        shadowColor: '#000',
        boxShadow: '0px 2px 4px gray',
        padding: 10,
        borderRadius: 10,
        alignItems: 'center',
    },
    signIn: {
        //background of red accent and text color of white
        backgroundColor: '#EF4444',
        color: 'white',
    },
    signUp: {
        backgroundColor: '#000',
        color: 'white',
    }
})