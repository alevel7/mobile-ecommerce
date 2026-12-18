import { useAuth, useClerk, useSignIn, useSignUp } from '@clerk/expo'
import { useRouter } from 'expo-router';
import { useState } from 'react'
import { Button, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import Toast from "react-native-toast-message";

export default function Login() {
    const router = useRouter()
    const { signIn } = useSignIn()
    const { isLoaded } = useAuth()
    const { isSignedIn } = useClerk()
    
    const [emailAddress, setEmailAddress] = useState('')
    const [password, setPassword] = useState('')
    const [code, setCode] = useState('')
    const [isVerifying, setIsVerifying] = useState(false)

    const handleSignIn = async () => {
        console.log(isSignedIn)
        if (isSignedIn){
            router.replace('/(tabs)')
        }
        const { error } = await signIn.password({ emailAddress, password })
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Sign In Error',
                text2: error.message,
            });
            return
        }
        console.log("Sign in successful")
        return router.replace('/(tabs)')
        // const { error: sendError } = await signIn.emailCode.sendCode()
        // if (sendError) {
        //     // Handle the error in your app.
        //     Toast.show({
        //         type: 'error',
        //         text1: 'Verification Error',
        //         text2: sendError.message,
        //     });
        //     return
        // }

        // setIsVerifying(true)
    }

    const handleVerify = async () => {
        const { error } = await signIn.emailCode.verifyCode({ code })
        if (error) {
            // Handle the error in your app.
            Toast.show({
                type: 'error',
                text1: 'Verification Error',
                text2: error.message,
            });
            return
        }

        const { error: finalizeError } = await signIn.finalize()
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
                <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>Sign In</Text>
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
            <TouchableOpacity onPress={handleSignIn} style={[styles.button, styles.signIn]}>
                <Text style={{ color: 'white' }}>Sign In</Text>
            </TouchableOpacity>
            {/* Required for sign-up flows on Expo web. Clerk skips the browser CAPTCHA on iOS and Android */}
            <View nativeID="clerk-captcha" />
            <View>
                <Text>Don't have an account?</Text>
                <TouchableOpacity onPress={() => router.push('/')} style={[styles.button, styles.signUp]}>
                    <Text style={{ color: 'white' }}>Sign Up</Text>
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
    button:{
        shadowColor: '#000',
        boxShadow: '0px 2px 4px gray',
        padding: 10,
        borderRadius: 10,
        alignItems: 'center',
    },
    signIn:{
        //background of red accent and text color of white
        backgroundColor: '#EF4444',
        color: 'white',
    },
    signUp:{
        backgroundColor: '#000',
        color: 'white',
    }
})