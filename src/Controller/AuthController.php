<?php

namespace App\Controller;

use App\Entity\User;
use App\Service\EmailFileWriter;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;

final class AuthController extends AbstractController
{
    #[Route('/api/register', name: 'api_register', methods: ['POST'])]
    public function register(
        Request $request,
        EntityManagerInterface $em,
        UserPasswordHasherInterface $hasher,
        EmailFileWriter $mailFile
    ): JsonResponse {
        $payload = json_decode($request->getContent(), true) ?: [];

        $email = mb_strtolower((string)($payload['email'] ?? ''));
        $password = (string)($payload['password'] ?? '');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
            return $this->json(['error' => 'Invalid email or password'], 422);
        }

        $existing = $em->getRepository(User::class)->findOneBy(['email' => $email]);
        if ($existing) {
            return $this->json(['error' => 'Email already registered'], 409);
        }

        $user = (new User())->setEmail($email);
        $user->setPassword($hasher->hashPassword($user, $password));

        $token = bin2hex(random_bytes(32));
        $user->setConfirmationToken($token);

        $em->persist($user);
        $em->flush();

        // Your frontend has /confirm/:token page, which calls POST /api/confirm/:token
        $confirmUrl = sprintf('%s/confirm/%s', $request->getSchemeAndHttpHost(), $token);

        $mailFile->write(
            $user->getEmail(),
            'Confirm your account',
            "Click to confirm:\n{$confirmUrl}\n"
        );

        return $this->json([
            'ok' => true,
            'message' => 'Registered. Confirmation email written to var/emails.',
        ], 201);
    }

    #[Route('/api/confirm/{token}', name: 'confirm_account', methods: ['POST'])]
    public function confirm(string $token, EntityManagerInterface $em): JsonResponse
    {
        /** @var User|null $user */
        $user = $em->getRepository(User::class)->findOneBy(['confirmationToken' => $token]);

        if (!$user) {
            return $this->json(['error' => 'Invalid or expired token'], 400);
        }

        // use the correct setter that exists in your User entity
        $user->setVerified(true);

        $user->setConfirmationToken(null);
        $em->flush();

        return $this->json(['ok' => true]);
    }

    #[Route('/api/me', name: 'api_me', methods: ['GET'])]
    public function me(): JsonResponse
    {
        /** @var User|null $user */
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['error' => 'Unauthorized'], 401);
        }

        return $this->json([
            'id' => $user->getId(),
            'email' => $user->getEmail(),
            'isVerified' => $user->isVerified(),
        ]);
    }

    #[Route('/api/login', name: 'api_login', methods: ['POST'])]
    public function login(): Response
    {
        return new Response('', 204);
    }

    #[Route('/api/logout', name: 'api_logout', methods: ['POST'])]
    public function logout(): Response
    {
        return new Response('', 204);
    }
}